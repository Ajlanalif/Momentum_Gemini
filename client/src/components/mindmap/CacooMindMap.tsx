import { useMemo, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  ReactFlowProvider,
  EdgeProps,
  BaseEdge,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';

// Color scheme for different groups
const NODE_COLORS = {
  center: '#3b82f6',      // Blue for center
  left1: '#f59e0b',       // Orange for left group 1
  left2: '#10b981',       // Green for left group 2
  right1: '#ef4444',      // Red for right group 1
  right2: '#60a5fa',      // Light blue for right group 2
};

interface CacooNodeData {
  label: string;
  group?: 'center' | 'left1' | 'left2' | 'right1' | 'right2';
}

interface CacooMindMapProps {
  nodes?: Node<CacooNodeData>[];
  edges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
}

// Calculate edge offsets to prevent overlapping parallel edges
const calculateEdgeOffsets = (nodes: Node[], edges: Edge[]): Map<string, number> => {
  const offsetMap = new Map<string, number>();
  const offsetSpacing = 25; // 25px spacing between parallel edges
  const tolerance = 30; // 30px tolerance for grouping edges
  
  // Group edges by their routing path (edges that will share similar horizontal segments)
  // For left-right layout, group edges that:
  // 1. Share the same source node (multiple children)
  // 2. Or have similar source Y and target Y positions (parallel paths)
  const edgeGroups = new Map<string, Edge[]>();
  
  edges.forEach((edge) => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    
    if (sourceNode && targetNode) {
      // Calculate the horizontal midpoint (where edges turn vertical)
      const horizontalRatio = 0.6;
      const sourceX = sourceNode.position.x + (sourceNode.width || 150) / 2;
      const targetX = targetNode.position.x + (targetNode.width || 150) / 2;
      const midX = sourceX + (targetX - sourceX) * horizontalRatio;
      
      // Group by source node ID and rounded midX (for edges from same parent)
      // Also consider source Y and target Y for parallel paths
      const sourceY = sourceNode.position.y + (sourceNode.height || 60) / 2;
      const targetY = targetNode.position.y + (targetNode.height || 60) / 2;
      
      // Round midX to nearest 20px to group edges with similar routing
      const roundedMidX = Math.round(midX / 20) * 20;
      const roundedSourceY = Math.round(sourceY / tolerance) * tolerance;
      const roundedTargetY = Math.round(targetY / tolerance) * tolerance;
      
      // Primary grouping: edges from same source
      const groupKey = `${edge.source}-${roundedMidX}`;
      
      if (!edgeGroups.has(groupKey)) {
        edgeGroups.set(groupKey, []);
      }
      edgeGroups.get(groupKey)!.push(edge);
    }
  });
  
  // Assign offsets to edges in each group
  edgeGroups.forEach((groupEdges, groupKey) => {
    if (groupEdges.length > 1) {
      // Sort edges by target Y position for consistent ordering
      groupEdges.sort((a, b) => {
        const nodeA = nodes.find(n => n.id === a.target);
        const nodeB = nodes.find(n => n.id === b.target);
        const yA = (nodeA?.position.y || 0) + (nodeA?.height || 60) / 2;
        const yB = (nodeB?.position.y || 0) + (nodeB?.height || 60) / 2;
        return yA - yB;
      });
      
      // Assign offsets centered around 0
      const totalOffset = (groupEdges.length - 1) * offsetSpacing;
      const startOffset = -totalOffset / 2;
      
      groupEdges.forEach((edge, index) => {
        const offsetY = startOffset + index * offsetSpacing;
        offsetMap.set(edge.id, offsetY);
      });
    } else {
      // Single edge in group, no offset needed
      offsetMap.set(groupEdges[0].id, 0);
    }
  });
  
  return offsetMap;
};

// Custom orthogonal step edge component (Cacoo-style) with horizontal-first routing and offset support
const StepEdge = ({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  sourcePosition, 
  targetPosition, 
  style = {},
  markerEnd,
  data,
}: EdgeProps) => {
  // Get offset from edge data (calculated during layout)
  const offsetY = (data as any)?.offsetY || 0;
  
  // Calculate orthogonal step path with horizontal-first routing
  // For left-right layout: horizontal first, then vertical
  // This ensures edges flow clearly from parent to child
  
  // Calculate midpoint for horizontal segment
  // Use 60% of the way for horizontal, then vertical
  const horizontalRatio = 0.6;
  const midX = sourceX + (targetX - sourceX) * horizontalRatio;
  
  // Apply vertical offset to the horizontal segment to prevent overlaps
  const midY = sourceY + offsetY;
  
  // Create path: horizontal first (with offset), then vertical
  const path = `M ${sourceX} ${sourceY} L ${midX} ${midY} L ${midX} ${targetY} L ${targetX} ${targetY}`;

  return (
    <BaseEdge
      id={id}
      path={path}
      markerEnd={markerEnd}
      style={{
        stroke: '#4b5563',
        strokeWidth: 2,
        ...style,
      }}
    />
  );
};

// Custom node component matching Cacoo style
const CacooNode = ({ data, selected }: { data: CacooNodeData; selected: boolean }) => {
  const group = data.group || 'center';
  const bgColor = NODE_COLORS[group];
  const textColor = group === 'center' ? '#ffffff' : '#000000';

  return (
    <div
      className="rounded-md shadow-md px-4 py-3 transition-all"
      style={{
        backgroundColor: bgColor,
        color: textColor,
        border: selected ? '2px solid #4b5563' : 'none',
        minWidth: '120px',
        maxWidth: '200px',
      }}
    >
      <div className="text-center">
        <span className="text-sm font-bold leading-tight block">
          {data.label}
        </span>
      </div>
    </div>
  );
};

// Sanitize edges: ensure one parent per node (strict tree structure)
const sanitizeEdges = (nodes: Node[], edges: Edge[]): Edge[] => {
  // Find root node (node with no incoming edges)
  const rootNodeId = nodes.find(
    (node) => !edges.some((edge) => edge.target === node.id)
  )?.id || nodes[0]?.id;

  // Build parent map: nodeId -> array of potential parents
  const parentMap = new Map<string, Array<{ edge: Edge; distance: number }>>();
  
  // Calculate distances from root using BFS
  const distances = new Map<string, number>();
  distances.set(rootNodeId, 0);
  
  const queue = [rootNodeId];
  const visited = new Set([rootNodeId]);
  
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentDistance = distances.get(currentId) || 0;
    
    edges.forEach((edge) => {
      if (edge.source === currentId && !visited.has(edge.target)) {
        distances.set(edge.target, currentDistance + 1);
        visited.add(edge.target);
        queue.push(edge.target);
      }
    });
  }

  // Group edges by target (child)
  edges.forEach((edge) => {
    if (edge.target !== rootNodeId) {
      const distance = distances.get(edge.target) ?? Infinity;
      if (!parentMap.has(edge.target)) {
        parentMap.set(edge.target, []);
      }
      parentMap.get(edge.target)!.push({ edge, distance });
    }
  });

  // For each node with multiple parents, choose the best one
  const sanitizedEdges: Edge[] = [];
  const processedTargets = new Set<string>();

  // Add all edges that don't create multiple parents
  edges.forEach((edge) => {
    if (edge.target === rootNodeId) {
      // Root has no parent, so these are root's children
      sanitizedEdges.push(edge);
    } else {
      const parents = parentMap.get(edge.target) || [];
      if (parents.length === 1) {
        // Only one parent, keep it
        sanitizedEdges.push(edge);
        processedTargets.add(edge.target);
      }
    }
  });

  // Handle nodes with multiple parents
  parentMap.forEach((parents, targetId) => {
    if (parents.length > 1 && !processedTargets.has(targetId)) {
      // Choose parent based on:
      // 1. Priority field in node data (if exists)
      // 2. Shortest distance to root
      parents.sort((a, b) => {
        // Check for priority in source node data
        const sourceA = nodes.find(n => n.id === a.edge.source);
        const sourceB = nodes.find(n => n.id === b.edge.source);
        const priorityA = (sourceA?.data as any)?.priority ?? 0;
        const priorityB = (sourceB?.data as any)?.priority ?? 0;
        
        if (priorityA !== priorityB) {
          return priorityB - priorityA; // Higher priority first
        }
        
        // If priorities are equal, use shortest distance
        return a.distance - b.distance;
      });

      // Keep only the best parent
      sanitizedEdges.push(parents[0].edge);
      processedTargets.add(targetId);
    }
  });

  return sanitizedEdges;
};

// Apply Dagre layout for left-right tree mindmap with center root
const applyLayout = (nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } => {
  // First, sanitize edges to ensure strict tree structure
  const sanitizedEdges = sanitizeEdges(nodes, edges);

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'LR', // Left to right
    nodesep: 100,  // Increased horizontal spacing between nodes (was 80)
    ranksep: 180,  // Increased vertical spacing between ranks (was 150)
    align: 'UL',   // Align to upper left
    acyclicer: 'greedy',
    ranker: 'tight-tree',
    edgesep: 60,   // Increased minimum separation between edges (was 50)
  });

  // Find root node (center node - node with no incoming edges)
  const rootNodeId = nodes.find(
    (node) => !sanitizedEdges.some((edge) => edge.target === node.id)
  )?.id || nodes[0]?.id;

  // Add nodes to dagre graph
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, {
      width: node.width || 150,
      height: node.height || 60,
    });
  });

  // Add sanitized edges to dagre graph
  sanitizedEdges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Calculate layout
  dagre.layout(dagreGraph);

  // Get all node positions
  const nodePositions = new Map<string, { x: number; y: number }>();
  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (nodeWithPosition) {
      nodePositions.set(node.id, {
        x: nodeWithPosition.x - (node.width || 150) / 2,
        y: nodeWithPosition.y - (node.height || 60) / 2,
      });
    }
  });

  // Center the root node horizontally
  const rootPosition = nodePositions.get(rootNodeId);
  if (rootPosition) {
    // Find the center X position of all nodes
    const allX = Array.from(nodePositions.values()).map((pos) => pos.x + (nodes.find(n => n.id === rootNodeId)?.width || 150) / 2);
    const minX = Math.min(...allX);
    const maxX = Math.max(...allX);
    const centerX = (minX + maxX) / 2;
    const rootCenterX = rootPosition.x + (nodes.find(n => n.id === rootNodeId)?.width || 150) / 2;
    const offsetX = centerX - rootCenterX;

    // Apply offset to all nodes to center the root
    nodePositions.forEach((pos, id) => {
      nodePositions.set(id, { x: pos.x + offsetX, y: pos.y });
    });
  }

  // Update node positions
  const layoutedNodes = nodes.map((node) => {
    const position = nodePositions.get(node.id) || { x: 0, y: 0 };
    return {
      ...node,
      position,
    };
  });

  // Calculate edge offsets to prevent overlapping
  const edgeOffsets = calculateEdgeOffsets(layoutedNodes, sanitizedEdges);
  
  // Add arrow markers and offsets to edges
  const layoutedEdges = sanitizedEdges.map((edge) => ({
    ...edge,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: '#4b5563',
    },
    data: {
      ...edge.data,
      offsetY: edgeOffsets.get(edge.id) || 0,
    },
  }));

  return { nodes: layoutedNodes, edges: layoutedEdges };
};

// Sample dataset with 10-15 nodes
const createSampleData = () => {
  const sampleNodes: Node<CacooNodeData>[] = [
    // Center node
    {
      id: 'center',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Cacoo', group: 'center' },
      width: 150,
      height: 60,
    },
    // Left group 1 (Orange)
    {
      id: 'left1-1',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Quick & Easy', group: 'left1' },
      width: 150,
      height: 60,
    },
    {
      id: 'left1-2',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'On Web Browser', group: 'left1' },
      width: 150,
      height: 60,
    },
    {
      id: 'left1-3',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Drag & Drop', group: 'left1' },
      width: 150,
      height: 60,
    },
    {
      id: 'left1-4',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Select Template', group: 'left1' },
      width: 150,
      height: 60,
    },
    // Left group 2 (Green)
    {
      id: 'left2-1',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Input', group: 'left2' },
      width: 150,
      height: 60,
    },
    {
      id: 'left2-2',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Stencil', group: 'left2' },
      width: 150,
      height: 60,
    },
    {
      id: 'left2-3',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Template', group: 'left2' },
      width: 150,
      height: 60,
    },
    {
      id: 'left2-4',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Upload Image', group: 'left2' },
      width: 150,
      height: 60,
    },
    // Right group 1 (Red)
    {
      id: 'right1-1',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Collaboration', group: 'right1' },
      width: 150,
      height: 60,
    },
    {
      id: 'right1-2',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Chat', group: 'right1' },
      width: 150,
      height: 60,
    },
    {
      id: 'right1-3',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Edit Simultaneously', group: 'right1' },
      width: 150,
      height: 60,
    },
    // Right group 2 (Light Blue)
    {
      id: 'right2-1',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'Output', group: 'right2' },
      width: 150,
      height: 60,
    },
    {
      id: 'right2-2',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'PNG', group: 'right2' },
      width: 150,
      height: 60,
    },
    {
      id: 'right2-3',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'SVG', group: 'right2' },
      width: 150,
      height: 60,
    },
    {
      id: 'right2-4',
      type: 'cacoo',
      position: { x: 0, y: 0 },
      data: { label: 'PDF', group: 'right2' },
      width: 150,
      height: 60,
    },
  ];

  const sampleEdges: Edge[] = [
    // Center to left groups
    { id: 'e-center-left1', source: 'center', target: 'left1-1', type: 'step' },
    { id: 'e-center-left2', source: 'center', target: 'left2-1', type: 'step' },
    // Center to right groups
    { id: 'e-center-right1', source: 'center', target: 'right1-1', type: 'step' },
    { id: 'e-center-right2', source: 'center', target: 'right2-1', type: 'step' },
    // Left group 1 children
    { id: 'e-left1-1', source: 'left1-1', target: 'left1-2', type: 'step' },
    { id: 'e-left1-2', source: 'left1-1', target: 'left1-3', type: 'step' },
    { id: 'e-left1-3', source: 'left1-1', target: 'left1-4', type: 'step' },
    // Left group 2 children
    { id: 'e-left2-1', source: 'left2-1', target: 'left2-2', type: 'step' },
    { id: 'e-left2-2', source: 'left2-1', target: 'left2-3', type: 'step' },
    { id: 'e-left2-3', source: 'left2-1', target: 'left2-4', type: 'step' },
    // Right group 1 children
    { id: 'e-right1-1', source: 'right1-1', target: 'right1-2', type: 'step' },
    { id: 'e-right1-2', source: 'right1-1', target: 'right1-3', type: 'step' },
    // Right group 2 children
    { id: 'e-right2-1', source: 'right2-1', target: 'right2-2', type: 'step' },
    { id: 'e-right2-2', source: 'right2-1', target: 'right2-3', type: 'step' },
    { id: 'e-right2-3', source: 'right2-1', target: 'right2-4', type: 'step' },
  ];

  return { nodes: sampleNodes, edges: sampleEdges };
};

const CacooMindMapInner = ({
  nodes: initialNodes,
  edges: initialEdges,
  onNodesChange,
  onEdgesChange,
}: CacooMindMapProps) => {
  // Use sample data if no nodes provided
  const sampleData = useMemo(() => createSampleData(), []);
  const defaultNodes = initialNodes || sampleData.nodes;
  const defaultEdges = initialEdges || sampleData.edges;

  // Apply layout to initial nodes
  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    return applyLayout(defaultNodes, defaultEdges);
  }, [defaultNodes, defaultEdges]);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(layoutedEdges);

  // Re-apply layout when edges structure changes
  useEffect(() => {
    const { nodes: updatedNodes, edges: updatedEdges } = applyLayout(nodes, edges);
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edges.length]); // Only re-layout when edge count changes (structure changes)

  // Notify parent of changes
  useEffect(() => {
    if (onNodesChange) {
      onNodesChange(nodes);
    }
  }, [nodes, onNodesChange]);

  useEffect(() => {
    if (onEdgesChange) {
      onEdgesChange(edges);
    }
  }, [edges, onEdgesChange]);

  // Custom node and edge types
  const nodeTypes = useMemo(
    () => ({
      cacoo: CacooNode,
    }),
    []
  );

  const edgeTypes = useMemo(
    () => ({
      step: StepEdge,
    }),
    []
  );

  // Edge styling - orthogonal step edges with arrows and offsets
  const styledEdges = useMemo(() => {
    return edges.map((edge) => ({
      ...edge,
      type: 'step',
      style: {
        stroke: '#4b5563',
        strokeWidth: 2,
      },
      animated: false,
      markerEnd: edge.markerEnd || {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#4b5563',
      },
      // Preserve offset data from layout
      data: edge.data || {},
    }));
  }, [edges]);

  return (
    <div className="w-full h-full bg-background">
      <ReactFlow
        nodes={nodes}
        edges={styledEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false} // Disable dragging to keep layout clean
        nodesConnectable={false}
        elementsSelectable={true}
        fitView
        fitViewOptions={{
          padding: 0.2,
          minZoom: 0.5,
          maxZoom: 1.5,
        }}
        defaultEdgeOptions={{
          type: 'step',
          style: { stroke: '#4b5563', strokeWidth: 2 },
          animated: false,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#4b5563',
          },
        }}
        onNodesChange={onNodesChangeInternal}
        onEdgesChange={onEdgesChangeInternal}
      >
        <Background 
          color="hsl(var(--border))" 
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
        />
        <Controls 
          className="bg-card border border-border rounded-lg shadow-lg"
          showInteractive={false}
        />
        <MiniMap
          nodeColor={(node) => {
            const group = (node.data as CacooNodeData)?.group || 'center';
            return NODE_COLORS[group];
          }}
          className="bg-card border border-border rounded-lg shadow-lg"
          maskColor="hsl(var(--muted) / 0.3)"
        />
      </ReactFlow>
    </div>
  );
};

export function CacooMindMap(props: CacooMindMapProps) {
  return (
    <ReactFlowProvider>
      <CacooMindMapInner {...props} />
    </ReactFlowProvider>
  );
}

// Export the layout function, edge sanitizer, and offset calculator for external use
export { applyLayout, sanitizeEdges, calculateEdgeOffsets, createSampleData, NODE_COLORS };
export type { CacooNodeData, CacooMindMapProps };

