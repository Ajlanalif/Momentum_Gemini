import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getTextColor } from './nodeColorUtils';

export interface MilestoneNodeData {
  label: string;
  status?: string;
  estimatedHours?: number;
  order?: number;
  startDate?: string;
  dueDate?: string;
}

export const MilestoneNode = memo(({ data, selected }: NodeProps<MilestoneNodeData>) => {
  // Cacoo-style: Red/Orange for milestones (projects/advanced)
  const bgColor = '#f59e0b'; // Orange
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

MilestoneNode.displayName = 'MilestoneNode';
