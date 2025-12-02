import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getTextColor } from './nodeColorUtils';

export interface CustomNodeData {
  label: string;
  description?: string;
  color?: string;
  startDate?: string;
  dueDate?: string;
}

export const CustomNode = memo(({ data, selected }: NodeProps<CustomNodeData>) => {
  // Cacoo-style: Default to blue, or use custom color if provided
  const bgColor = data.color || '#3b82f6';
  const textColor = getTextColor(bgColor);

  return (
    <>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-gray-600" />
      <Handle type="target" position={Position.Left} className="w-2 h-2 !bg-gray-600" />
      <div 
        className={`min-w-[150px] max-w-[190px] rounded-md shadow-md p-3 transition-all ${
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

CustomNode.displayName = 'CustomNode';
