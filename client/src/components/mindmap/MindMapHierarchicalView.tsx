import { useState, useMemo } from 'react';
import { Node, Edge } from 'reactflow';
import { 
  ChevronDown, 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  Edit, 
  Plus,
  BookOpen,
  Rocket,
  Target,
  GraduationCap,
  Code,
  Flag
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Progress } from '../ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';

interface MindMapHierarchicalViewProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  editable?: boolean;
}

interface HierarchicalNode {
  id: string;
  label: string;
  description?: string;
  type: string;
  data: any;
  completed?: boolean;
  progress?: number;
  children?: HierarchicalNode[];
  isParent?: boolean;
  expanded?: boolean;
}

type PhaseType = 'fundamental' | 'advanced' | 'project';

interface Phase {
  type: PhaseType;
  label: string;
  icon: React.ReactNode;
  color: string;
  nodes: HierarchicalNode[];
  expanded: boolean;
}

export function MindMapHierarchicalView({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  editable = true,
}: MindMapHierarchicalViewProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<PhaseType>>(new Set());
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());
  const [editingNode, setEditingNode] = useState<HierarchicalNode | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    label: '',
    description: '',
    completed: false,
    progress: 0,
  });

  // Organize nodes into hierarchical structure
  const phases = useMemo(() => {
    // Find root/center node
    const rootNode = nodes.find(
      n => n.id === 'center' || 
           n.id === 'root' || 
           n.id.includes('central') ||
           !edges.some(e => e.target === n.id)
    ) || nodes[0];

    // Build parent-child relationships from edges
    const nodeMap = new Map<string, HierarchicalNode>();
    const childrenMap = new Map<string, string[]>();

    // First pass: create all nodes and identify children
    nodes.forEach(node => {
      if (node.id === rootNode?.id) return;

      const nodeData = node.data || {};
      const label = (nodeData.label || '').toLowerCase();
      const description = (nodeData.description || '').toLowerCase();
      const type = node.type || 'custom';

      // Determine phase based on node data
      let phase: PhaseType = 'fundamental';
      
      if (
        label.includes('project') || 
        label.includes('build') || 
        label.includes('portfolio') ||
        label.includes('capstone') ||
        type === 'milestone'
      ) {
        phase = 'project';
      } else if (
        label.includes('advanced') || 
        label.includes('expert') || 
        label.includes('deep') ||
        label.includes('optimization') ||
        (nodeData.level && ['advanced', 'expert'].includes(nodeData.level))
      ) {
        phase = 'advanced';
      } else {
        phase = 'fundamental';
      }

      const hierarchicalNode: HierarchicalNode = {
        id: node.id,
        label: nodeData.label || 'Untitled',
        description: nodeData.description,
        type,
        data: nodeData,
        completed: nodeData.completed || false,
        progress: nodeData.progress || 0,
        children: [],
        isParent: false,
        expanded: expandedParents.has(node.id),
      };

      nodeMap.set(node.id, hierarchicalNode);
    });

    // Second pass: build parent-child relationships from edges
    edges.forEach(edge => {
      const parent = nodeMap.get(edge.source);
      const child = nodeMap.get(edge.target);
      
      if (parent && child && parent.id !== child.id) {
        // Build parent-child relationship based on edges
        // This creates the flow structure: parent nodes with sub-nodes underneath
        if (!parent.children) {
          parent.children = [];
        }
        if (!parent.children.find(c => c.id === child.id)) {
          parent.children.push(child);
          parent.isParent = true;
        }
      }
    });

    // Organize nodes into phases with parent-child structure
    const fundamentalNodes: HierarchicalNode[] = [];
    const advancedNodes: HierarchicalNode[] = [];
    const projectNodes: HierarchicalNode[] = [];

    nodeMap.forEach(node => {
      const label = (node.label || '').toLowerCase();
      const type = node.type || 'custom';
      
      let phase: PhaseType = 'fundamental';
      if (
        label.includes('project') || 
        label.includes('build') || 
        label.includes('portfolio') ||
        label.includes('capstone') ||
        type === 'milestone'
      ) {
        phase = 'project';
      } else if (
        label.includes('advanced') || 
        label.includes('expert') || 
        label.includes('deep') ||
        label.includes('optimization') ||
        (node.data.level && ['advanced', 'expert'].includes(node.data.level))
      ) {
        phase = 'advanced';
      }

      // Only add nodes that don't have a parent (or are top-level)
      const hasParent = Array.from(nodeMap.values()).some(n => 
        n.children?.some(c => c.id === node.id)
      );

      if (!hasParent) {
        if (phase === 'fundamental') {
          fundamentalNodes.push(node);
        } else if (phase === 'advanced') {
          advancedNodes.push(node);
        } else {
          projectNodes.push(node);
        }
      }
    });

    const phaseConfig: Phase[] = [
      {
        type: 'fundamental',
        label: 'Fundamental',
        icon: <BookOpen className="w-5 h-5" />,
        color: 'hsl(var(--chart-1))',
        nodes: fundamentalNodes,
        expanded: expandedPhases.has('fundamental'),
      },
      {
        type: 'advanced',
        label: 'Advanced',
        icon: <Rocket className="w-5 h-5" />,
        color: 'hsl(var(--chart-2))',
        nodes: advancedNodes,
        expanded: expandedPhases.has('advanced'),
      },
      {
        type: 'project',
        label: 'Project',
        icon: <Target className="w-5 h-5" />,
        color: 'hsl(var(--chart-3))',
        nodes: projectNodes,
        expanded: expandedPhases.has('project'),
      },
    ];

    return phaseConfig;
  }, [nodes, edges, expandedParents]);

  const togglePhase = (phaseType: PhaseType) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseType)) {
      newExpanded.delete(phaseType);
    } else {
      newExpanded.add(phaseType);
    }
    setExpandedPhases(newExpanded);
  };

  const toggleParent = (nodeId: string) => {
    const newExpanded = new Set(expandedParents);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedParents(newExpanded);
  };

  const toggleComplete = (nodeId: string) => {
    if (!editable || !onNodesChange) return;

    const updatedNodes = nodes.map(node => {
      if (node.id === nodeId) {
        const currentCompleted = node.data?.completed || false;
        const newCompleted = !currentCompleted;
        return {
          ...node,
          data: {
            ...(node.data || {}),
            completed: newCompleted,
            // Auto-update progress to 100% when completed
            progress: newCompleted ? 100 : (node.data?.progress || 0),
          },
        };
      }
      return node;
    });

    onNodesChange(updatedNodes);
  };

  const handleEdit = (node: HierarchicalNode) => {
    setEditingNode(node);
    setEditForm({
      label: node.label,
      description: node.description || '',
      completed: node.completed || false,
      progress: node.progress || 0,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingNode || !onNodesChange) return;

    const updatedNodes = nodes.map(node => {
      if (node.id === editingNode.id) {
        return {
          ...node,
          data: {
            ...node.data,
            label: editForm.label,
            description: editForm.description,
            completed: editForm.completed,
            progress: editForm.progress,
          },
        };
      }
      return node;
    });

    onNodesChange(updatedNodes);
    setIsEditModalOpen(false);
    setEditingNode(null);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'course':
        return <GraduationCap className="w-4 h-4" />;
      case 'skill':
        return <Code className="w-4 h-4" />;
      case 'milestone':
        return <Flag className="w-4 h-4" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  const getCompletionStats = (phaseNodes: HierarchicalNode[]) => {
    const total = phaseNodes.length;
    const completed = phaseNodes.filter(n => n.completed).length;
    const progress = total > 0 ? (completed / total) * 100 : 0;
    return { total, completed, progress };
  };

  return (
    <div className="w-full h-full overflow-y-auto p-6 bg-background">
      <div className="max-w-5xl mx-auto space-y-4">
        {phases.map((phase) => {
          const stats = getCompletionStats(phase.nodes);
          
          return (
            <Card key={phase.type} className="border-2">
              <CardHeader 
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => togglePhase(phase.type)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${phase.color}20`, color: phase.color }}
                    >
                      {phase.icon}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl flex items-center gap-2">
                        {expandedPhases.has(phase.type) ? (
                          <ChevronDown className="w-5 h-5" />
                        ) : (
                          <ChevronRight className="w-5 h-5" />
                        )}
                        {phase.label}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>{phase.nodes.length} items</span>
                        <span>•</span>
                        <span>{stats.completed}/{stats.total} completed</span>
                        {stats.total > 0 && (
                          <>
                            <span>•</span>
                            <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                              <Progress value={stats.progress} className="h-2" />
                              <span className="text-xs">{Math.round(stats.progress)}%</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {expandedPhases.has(phase.type) && (
                <CardContent className="pt-0">
                  {phase.nodes.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <div 
                        className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3"
                        style={{ backgroundColor: `${phase.color}20`, color: phase.color }}
                      >
                        {phase.icon}
                      </div>
                      <p className="font-medium mb-1">No items in this phase yet</p>
                      <p className="text-sm">Items will appear here as you add them to your mind map</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {phase.nodes.map((node) => (
                        <div key={node.id} className="space-y-1">
                          {/* Parent Node */}
                          <div
                            className={`flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group ${
                              node.isParent ? 'font-semibold' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2 flex-shrink-0">
                              {node.isParent && (
                                <button
                                  onClick={() => toggleParent(node.id)}
                                  className="mt-0.5 flex-shrink-0"
                                >
                                  {expandedParents.has(node.id) ? (
                                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                  )}
                                </button>
                              )}
                              {!node.isParent && <div className="w-4" />}
                              <button
                                onClick={() => editable && toggleComplete(node.id)}
                                className="mt-0.5 flex-shrink-0"
                                disabled={!editable}
                              >
                                {node.completed ? (
                                  <CheckCircle2 
                                    className="w-5 h-5 text-green-600" 
                                    style={{ color: phase.color }}
                                  />
                                ) : (
                                  <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                                )}
                              </button>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <div 
                                    className="flex-shrink-0"
                                    style={{ color: phase.color }}
                                  >
                                    {getNodeIcon(node.type)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className={`text-sm truncate ${node.isParent ? 'font-semibold' : 'font-medium'}`}>
                                      {node.label}
                                    </h4>
                                    {node.description && (
                                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                        {node.description}
                                      </p>
                                    )}
                                    {node.progress !== undefined && node.progress > 0 && (
                                      <div className="mt-2">
                                        <Progress value={node.progress} className="h-1.5" />
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge variant="outline" className="text-xs">
                                    {node.type}
                                  </Badge>
                                  {editable && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEdit(node);
                                      }}
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Additional node data */}
                              {(node.data.courseCode || node.data.level || node.data.status) && (
                                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                  {node.data.courseCode && (
                                    <span>Code: {node.data.courseCode}</span>
                                  )}
                                  {node.data.level && (
                                    <span>Level: {node.data.level}</span>
                                  )}
                                  {node.data.status && (
                                    <span>Status: {node.data.status}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Sub-nodes (Children) */}
                          {node.isParent && node.children && node.children.length > 0 && expandedParents.has(node.id) && (
                            <div className="ml-8 space-y-1 border-l-2 border-border pl-4">
                              {node.children.map((child) => (
                                <div
                                  key={child.id}
                                  className="flex items-start gap-3 p-2 rounded-lg border bg-muted/30 hover:bg-accent/50 transition-colors group"
                                >
                                  <button
                                    onClick={() => editable && toggleComplete(child.id)}
                                    className="mt-0.5 flex-shrink-0"
                                    disabled={!editable}
                                  >
                                    {child.completed ? (
                                      <CheckCircle2 
                                        className="w-4 h-4 text-green-600" 
                                        style={{ color: phase.color }}
                                      />
                                    ) : (
                                      <Circle className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                                    )}
                                  </button>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <div 
                                          className="flex-shrink-0"
                                          style={{ color: phase.color }}
                                        >
                                          {getNodeIcon(child.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <h5 className="text-xs font-medium truncate">
                                            {child.label}
                                          </h5>
                                          {child.description && (
                                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                              {child.description}
                                            </p>
                                          )}
                                          {child.progress !== undefined && child.progress > 0 && (
                                            <div className="mt-1">
                                              <Progress value={child.progress} className="h-1" />
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2 flex-shrink-0">
                                        <Badge variant="outline" className="text-xs">
                                          {child.type}
                                        </Badge>
                                        {editable && (
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleEdit(child);
                                            }}
                                          >
                                            <Edit className="w-3 h-3" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Edit Node Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>
              Update the details for this learning item
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-label">Label</Label>
              <Input
                id="edit-label"
                value={editForm.label}
                onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="edit-completed"
                checked={editForm.completed}
                onCheckedChange={(checked) => 
                  setEditForm({ ...editForm, completed: checked === true })
                }
              />
              <Label htmlFor="edit-completed" className="cursor-pointer">
                Mark as completed
              </Label>
            </div>
            <div>
              <Label htmlFor="edit-progress">Progress (%)</Label>
              <Input
                id="edit-progress"
                type="number"
                min="0"
                max="100"
                value={editForm.progress}
                onChange={(e) => 
                  setEditForm({ ...editForm, progress: parseInt(e.target.value) || 0 })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

