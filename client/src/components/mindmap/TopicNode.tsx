import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getTextColor } from './nodeColorUtils';

export interface TopicNodeData {
  label: string;
  description?: string;
  color?: string;
  startDate?: string;
  dueDate?: string;
}

export const TopicNode = memo(({ data, selected }: NodeProps<TopicNodeData>) => {
  // Cacoo-style: Light blue for topics (intermediate), or use custom color if provided
  const bgColor = data.color || '#93c5fd'; // Lighter blue
  const textColor = getTextColor(bgColor);

  return (
    <>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-gray-600" />
      <Handle type="target" position={Position.Left} className="w-2 h-2 !bg-gray-600" />
      <div 
        className={`min-w-[140px] max-w-[180px] rounded-md shadow-md p-2.5 transition-all ${
          selected ? 'ring-2 ring-gray-400 shadow-lg' : 'hover:shadow-lg'
        }`}
        style={{
          backgroundColor: bgColor,
          color: textColor,
        }}
      >
        <div className="text-center">
          <span className="text-xs font-semibold leading-tight block">
            {data.label}
          </span>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="w-2 h-2 !bg-gray-600" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-gray-600" />
    </>
  );
});

TopicNode.displayName = 'TopicNode';
