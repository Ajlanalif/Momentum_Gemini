import { useCallback, useMemo, useEffect, useImperativeHandle, forwardRef, useRef } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  BackgroundVariant,
  Panel,
  NodeChange,
  EdgeChange,
  ConnectionLineType,
  ConnectionMode,
  ReactFlowProvider,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';

import { CourseNode } from './CourseNode';
import { SkillNode } from './SkillNode';
import { MilestoneNode } from './MilestoneNode';
import { TopicNode } from './TopicNode';
import { CustomNode } from './CustomNode';

interface MindMapCanvasProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  onNodeClick?: (event: React.MouseEvent, node: Node) => void;
  onNodeDoubleClick?: (event: React.MouseEvent, node: Node) => void;
  editable?: boolean;
  onZoomControlsReady?: (controls: { zoomIn: () => void; zoomOut: () => void; fitView: () => void }) => void;
}

// Apply tree layout using Dagre (top-down hierarchical tree)
const applyTreeLayout = (nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } => {
  if (nodes.length === 0) return { nodes, edges };

  // Default node dimensions (matching the node component min/max widths)
  const DEFAULT_NODE_WIDTH = 180;
  const DEFAULT_NODE_HEIGHT = 80;

  // If no edges, layout nodes in a simple grid
  if (edges.length === 0) {
    const cols = Math.ceil(Math.sqrt(nodes.length));
    const spacing = 200; // Reduced from 250 - just enough to prevent overlap
    const startX = 200;
    const startY = 100;
    
    const layoutedNodes = nodes.map((node, index) => ({
      ...node,
      width: node.width || DEFAULT_NODE_WIDTH,
      height: node.height || DEFAULT_NODE_HEIGHT,
      position: {
        x: startX + (index % cols) * spacing - DEFAULT_NODE_WIDTH / 2,
        y: startY + Math.floor(index / cols) * spacing - DEFAULT_NODE_HEIGHT / 2,
      },
    }));
    
    return { nodes: layoutedNodes, edges };
  }

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'TB', // Top to bottom (tree style)
    nodesep: 50,   // Horizontal spacing between nodes at same level (prevents edge overlap)
    ranksep: 120,  // Vertical spacing between levels (allows better edge routing)
    align: 'UL',   // Align to upper left
    acyclicer: 'greedy',
    ranker: 'tight-tree', // Use tight-tree for proper tree layout
    edgesep: 60,   // Increased: Minimum separation between edges to prevent overlaps
  });

  // Add nodes to dagre graph with their dimensions
  nodes.forEach((node) => {
    const width = node.width || DEFAULT_NODE_WIDTH;
    const height = node.height || DEFAULT_NODE_HEIGHT;
    dagreGraph.setNode(node.id, {
      width,
      height,
    });
  });

  // Add edges to dagre graph
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Calculate layout
  dagre.layout(dagreGraph);

  // Update node positions based on layout
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const width = node.width || DEFAULT_NODE_WIDTH;
    const height = node.height || DEFAULT_NODE_HEIGHT;
    
    if (nodeWithPosition) {
      return {
        ...node,
        width, // Ensure width is set
        height, // Ensure height is set
        position: {
          x: nodeWithPosition.x - width / 2,
          y: nodeWithPosition.y - height / 2,
        },
      };
    }
    // Fallback if dagre didn't position the node
    return {
      ...node,
      width,
      height,
      position: node.position || { x: 0, y: 0 },
    };
  });

  // Enhance edges with proper tree-style appearance
  const layoutedEdges = edges.map((edge) => ({
    ...edge,
    type: 'smoothstep', // Smooth step edges for tree look
    style: {
      stroke: '#4b5563', // Dark gray
      strokeWidth: 2, // Slightly thicker for visibility
    },
    animated: false,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: '#4b5563',
    },
  }));

  return { nodes: layoutedNodes, edges: layoutedEdges };
};

// Define nodeTypes outside component to avoid recreation
const nodeTypes = {
  course: CourseNode,
  skill: SkillNode,
  milestone: MilestoneNode,
  topic: TopicNode,
  custom: CustomNode,
};

const MindMapCanvasInner = forwardRef<any, MindMapCanvasProps>(({
  initialNodes = [],
  initialEdges = [],
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onNodeDoubleClick,
  editable = true,
  onZoomControlsReady,
}, ref) => {
  // Normalize initial nodes for initial state
  const normalizedInitialNodes = useMemo(() => {
    return (initialNodes || []).map(node => ({
      ...node,
      type: node.type || 'custom',
      data: node.data || { label: 'Untitled' },
      width: node.width || 180,
      height: node.height || 80,
    }));
  }, [initialNodes]);

  // Check if initial nodes have valid positions
  const hasValidInitialPositions = normalizedInitialNodes.length > 0 && 
    normalizedInitialNodes.every(node => 
      node.position && 
      typeof node.position.x === 'number' && 
      typeof node.position.y === 'number' &&
      !isNaN(node.position.x) && 
      !isNaN(node.position.y) &&
      (node.position.x !== 0 || node.position.y !== 0)
    );

  // Apply tree layout only if positions are missing or invalid
  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    if (hasValidInitialPositions && normalizedInitialNodes.length > 1) {
      const positions = normalizedInitialNodes.map(n => n.position);
      const uniquePositions = new Set(positions.map(p => `${p.x},${p.y}`));
      // If positions are diverse, use them; otherwise apply layout
      if (uniquePositions.size > normalizedInitialNodes.length * 0.5) {
        return { nodes: normalizedInitialNodes, edges: initialEdges || [] };
      }
    }
    // Default: apply tree layout
    return applyTreeLayout(normalizedInitialNodes, initialEdges || []);
  }, [normalizedInitialNodes, initialEdges, hasValidInitialPositions]);

  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(layoutedEdges);
  
  // Store ReactFlow instance in ref (set via onInit callback)
  const reactFlowInstanceRef = useRef<any>(null);
  
  // Handle ReactFlow initialization
  const onInit = useCallback((instance: any) => {
    reactFlowInstanceRef.current = instance;
    if (onZoomControlsReady) {
      onZoomControlsReady({
        zoomIn: () => instance.zoomIn(),
        zoomOut: () => instance.zoomOut(),
        fitView: (options?: any) => instance.fitView(options),
      });
    }
  }, [onZoomControlsReady]);

  // Track previous positions hash to detect layout changes
  const prevPositionsHashRef = useRef<string>('');
  const isInitialMountRef = useRef(true);
  const lastExternalLayoutUpdateRef = useRef<string>('');

  // Update nodes and edges when layout changes (from handleLayout)
  // This handles external layout updates without remounting
  useEffect(() => {
    // Create a hash of all node positions to detect changes
    const positionsHash = JSON.stringify(
      (initialNodes || [])
        .sort((a, b) => a.id.localeCompare(b.id))
        .map(n => ({ id: n.id, x: n.position?.x ?? 0, y: n.position?.y ?? 0 }))
    );
    
    // On initial mount, store hash and skip update
    if (isInitialMountRef.current) {
      prevPositionsHashRef.current = positionsHash;
      lastExternalLayoutUpdateRef.current = positionsHash;
      isInitialMountRef.current = false;
      return;
    }
    
    // Skip if positions haven't changed
    if (positionsHash === prevPositionsHashRef.current) {
      return;
    }
    
    prevPositionsHashRef.current = positionsHash;

    // Normalize nodes
    const normalizedNodes = (initialNodes || []).map(node => ({
      ...node,
      type: node.type || 'custom',
      data: node.data || { label: 'Untitled' },
      width: node.width || 180,
      height: node.height || 80,
    }));
    
    // Check if nodes have valid positions (from handleLayout)
    const hasValidPositions = normalizedNodes.length > 0 && 
      normalizedNodes.every(node => 
        node.position && 
        typeof node.position.x === 'number' && 
        typeof node.position.y === 'number' &&
        !isNaN(node.position.x) && 
        !isNaN(node.position.y)
      );
    
    // If positions are valid, update directly (from handleLayout)
    if (hasValidPositions && normalizedNodes.length > 0) {
      setNodes(normalizedNodes);
      setEdges(initialEdges || []);
      // Update the ref to prevent edge count effect from overriding this layout
      lastExternalLayoutUpdateRef.current = positionsHash;
    }
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Fit view to show all nodes when nodes load or change
  useEffect(() => {
    if (nodes.length > 0 && reactFlowInstanceRef.current) {
      // Small delay to ensure ReactFlow is ready and nodes are positioned
      const timeoutId = setTimeout(() => {
        if (reactFlowInstanceRef.current) {
          reactFlowInstanceRef.current.fitView({ 
            padding: 0.1, // Reduced padding (10%) to fit more nodes on screen
            duration: 500, // Smooth animation
            minZoom: 0.1, // Allow more zoom out for large mindmaps
            maxZoom: 2,
            includeHiddenNodes: false
          });
        }
      }, 500); // Longer delay to ensure layout and rendering is complete
      
      return () => clearTimeout(timeoutId);
    }
  }, [nodes.length]); // Only trigger when node count changes


  // Handle connection between nodes
  const onConnect = useCallback(
    (params: Connection) => {
      if (editable) {
        const newEdges = addEdge({ 
          ...params, 
          type: 'smoothstep', // Tree-style smooth step edges
          animated: false,
          style: { stroke: '#4b5563', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#4b5563',
          },
        }, edges);
        
        // Re-apply layout with new edges
        const { nodes: updatedNodes, edges: updatedEdges } = applyTreeLayout(nodes, newEdges);
        setNodes(updatedNodes);
        setEdges(updatedEdges);
        onEdgesChange?.(updatedEdges);
        onNodesChange?.(updatedNodes);
      }
    },
    [editable, edges, nodes, setEdges, setNodes, onEdgesChange, onNodesChange]
  );

  // Handle node changes and notify parent
  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChangeInternal(changes);
    },
    [onNodesChangeInternal]
  );

  // Handle edge changes and notify parent
  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      onEdgesChangeInternal(changes);
      
      // After edges change, get the updated edges and re-apply layout
      // We need to wait for the state to update, so we'll handle this in the effect below
    },
    [onEdgesChangeInternal]
  );

  // Re-apply layout when edges are deleted (track edge count to detect deletions)
  // But only if the layout wasn't just updated externally (from handleLayout)
  const prevEdgeCountRef = useRef(edges.length);
  
  useEffect(() => {
    // Check if this is an external layout update (positions changed from handleLayout)
    const currentPositionsHash = JSON.stringify(
      (initialNodes || [])
        .sort((a, b) => a.id.localeCompare(b.id))
        .map(n => ({ id: n.id, x: n.position?.x ?? 0, y: n.position?.y ?? 0 }))
    );
    
    // If positions changed externally, skip auto-layout (handleLayout already applied it)
    if (currentPositionsHash !== lastExternalLayoutUpdateRef.current) {
      lastExternalLayoutUpdateRef.current = currentPositionsHash;
      prevEdgeCountRef.current = edges.length;
      return;
    }
    
    // Only re-apply layout if edge count changed (edge was added or deleted internally)
    if (nodes.length > 0 && prevEdgeCountRef.current !== edges.length) {
      prevEdgeCountRef.current = edges.length;
      const { nodes: updatedNodes, edges: updatedEdges } = applyTreeLayout(nodes, edges);
      setNodes(updatedNodes);
      setEdges(updatedEdges);
    }
  }, [edges.length, nodes, edges, setNodes, setEdges, initialNodes]);

  // Notify parent of node changes after state update
  useEffect(() => {
    if (onNodesChange) {
      onNodesChange(nodes);
    }
  }, [nodes, onNodesChange]);

  // Notify parent of edge changes after state update
  useEffect(() => {
    if (onEdgesChange) {
      onEdgesChange(edges);
    }
  }, [edges, onEdgesChange]);

  // Expose zoom controls to parent
  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (reactFlowInstanceRef.current) {
        reactFlowInstanceRef.current.zoomIn();
      }
    },
    zoomOut: () => {
      if (reactFlowInstanceRef.current) {
        reactFlowInstanceRef.current.zoomOut();
      }
    },
    fitView: () => {
      if (reactFlowInstanceRef.current) {
        reactFlowInstanceRef.current.fitView({ padding: 0.1, duration: 500, minZoom: 0.1, maxZoom: 2 });
      }
    },
  }));

  // Node color for minimap - with category/phase-based coloring
  const nodeColor = (node: Node) => {
    const nodeData = node.data || {};
    const category = (nodeData.category || '').toLowerCase();
    const phase = (nodeData.phase || '').toLowerCase();
    const label = (nodeData.label || '').toLowerCase();
    const level = (nodeData.level || '').toLowerCase();

    // Color by phase/category first (most important)
    if (phase.includes('fundamental') || phase.includes('foundation') || 
        category.includes('foundation') || category.includes('fundamental') ||
        label.includes('fundamental') || label.includes('foundation')) {
      return 'hsl(var(--chart-1))'; // Green for fundamentals
    }
    
    if (phase.includes('intermediate') || phase.includes('core') ||
        category.includes('intermediate') || category.includes('core') ||
        level === 'intermediate') {
      return 'hsl(var(--chart-2))'; // Blue for intermediate
    }
    
    if (phase.includes('advanced') || phase.includes('expert') ||
        category.includes('advanced') || category.includes('expert') ||
        level === 'advanced' || level === 'expert') {
      return 'hsl(var(--chart-3))'; // Orange for advanced
    }
    
    if (phase.includes('project') || category.includes('project') ||
        label.includes('project') || node.type === 'milestone') {
      return 'hsl(var(--chart-4))'; // Purple for projects
    }

    // Fallback to type-based coloring
    switch (node.type) {
      case 'course':
        return 'hsl(var(--chart-1))';
      case 'skill':
        return 'hsl(var(--chart-2))';
      case 'milestone':
        return 'hsl(var(--chart-3))';
      case 'topic':
        return 'hsl(var(--chart-4))';
      default:
        return 'hsl(var(--primary))';
    }
  };

  return (
    <div className="w-full h-full bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        deleteKeyCode={editable ? ['Backspace', 'Delete'] : null}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onInit={onInit}
        nodeTypes={nodeTypes}
        fitView={false}
        attributionPosition="bottom-left"
        className="bg-background"
        nodesDraggable={editable}
        nodesConnectable={editable}
        elementsSelectable={editable}
        connectionMode={ConnectionMode.Loose}
        connectionLineType={ConnectionLineType.SmoothStep}
        panOnDrag={true}
        zoomOnScroll={true}
        preventScrolling={false}
        connectionLineStyle={{
          stroke: '#4b5563', // Dark gray
          strokeWidth: 2,
        }}
        defaultEdgeOptions={{
          type: 'smoothstep', // Tree-style smooth step edges
          animated: false,
          style: { 
            strokeWidth: 2, 
            stroke: '#4b5563', // Dark gray
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#4b5563',
          },
        }}
      >
        <Background 
          color="hsl(var(--border))" 
          variant={BackgroundVariant.Dots}
          gap={16}
          size={1}
        />
        <Controls 
          className="bg-card border border-border rounded-lg shadow-lg"
          showInteractive={false}
        />
        <MiniMap
          nodeColor={nodeColor}
          className="bg-card border border-border rounded-lg shadow-lg"
          maskColor="hsl(var(--muted) / 0.3)"
        />
        <Panel position="top-right" className="text-xs text-muted-foreground bg-card/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-border">
          {editable ? 'Edit Mode · Tip: select an edge and press Delete/Backspace to remove it' : 'View Only'}
        </Panel>
      </ReactFlow>
    </div>
  );
});

MindMapCanvasInner.displayName = 'MindMapCanvasInner';

export function MindMapCanvas(props: MindMapCanvasProps) {
  return (
    <ReactFlowProvider>
      <MindMapCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
