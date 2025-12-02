import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getTextColor } from './nodeColorUtils';

export interface SkillNodeData {
  label: string;
  category?: string;
  level?: string;
  progress?: number;
  timeSpent?: string;
  startDate?: string;
  dueDate?: string;
}

export const SkillNode = memo(({ data, selected }: NodeProps<SkillNodeData>) => {
  // Determine if this is the center node
  const isCenter = data.label?.toLowerCase().includes('center') || 
                   data.category?.toLowerCase().includes('main topic');
  
  // Determine color based on category/phase (Cacoo-style)
  const category = (data.category || '').toLowerCase();
  const phase = (data.phase || '').toLowerCase();
  const level = (data.level || '').toLowerCase();
  
  let bgColor = '#3b82f6'; // Default blue
  
  if (isCenter) {
    // Center node: Dark blue
    bgColor = '#1e40af';
  } else if (category.includes('foundation') || category.includes('fundamental') || 
             phase.includes('fundamental') || phase.includes('foundation') || 
             level === 'beginner') {
    // Fundamentals: Vibrant green
    bgColor = '#10b981';
  } else if (category.includes('intermediate') || category.includes('core') ||
             phase.includes('intermediate') || phase.includes('core') ||
             level === 'intermediate') {
    // Intermediate: Vibrant blue
    bgColor = '#3b82f6';
  } else if (category.includes('advanced') || category.includes('expert') ||
             phase.includes('advanced') || phase.includes('expert') ||
             level === 'advanced' || level === 'expert') {
    // Advanced: Vibrant orange
    bgColor = '#f59e0b';
  } else if (category.includes('project') || phase.includes('project')) {
    // Projects: Vibrant red
    bgColor = '#ef4444';
  }

  // Check if this is a sub-node (lighter shade)
  const isSubNode = data.level === 'sub' || category.includes('sub');
  if (isSubNode && !isCenter) {
    // Make sub-nodes lighter (add 40% white)
    const rgb = bgColor.match(/\d+/g);
    if (rgb) {
      const r = Math.min(255, parseInt(rgb[0]) + Math.floor((255 - parseInt(rgb[0])) * 0.4));
      const g = Math.min(255, parseInt(rgb[1]) + Math.floor((255 - parseInt(rgb[1])) * 0.4));
      const b = Math.min(255, parseInt(rgb[2]) + Math.floor((255 - parseInt(rgb[2])) * 0.4));
      bgColor = `rgb(${r}, ${g}, ${b})`;
    }
  }

  // Determine text color based on background brightness
  const textColor = getTextColor(bgColor);

  return (
    <>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-gray-600" />
      <Handle type="target" position={Position.Left} className="w-2 h-2 !bg-gray-600" />
      <div 
        className={`min-w-[160px] max-w-[200px] rounded-md shadow-md p-3 transition-all ${
          selected ? 'ring-2 ring-gray-400 shadow-lg' : 'hover:shadow-lg'
        }`}
        style={{
          backgroundColor: bgColor,
          color: textColor,
        }}
      >
        <div className="text-center">
          <span className="text-sm font-semibold leading-tight block">
            {data.label}
          </span>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="w-2 h-2 !bg-gray-600" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-gray-600" />
    </>
  );
});

SkillNode.displayName = 'SkillNode';
