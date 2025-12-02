import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { getTextColor } from './nodeColorUtils';

export interface CourseNodeData {
  label: string;
  courseCode?: string;
  progress?: number;
  credits?: number;
  status?: string;
  startDate?: string;
  dueDate?: string;
}

export const CourseNode = memo(({ data, selected }: NodeProps<CourseNodeData>) => {
  // Cacoo-style: Green for courses (fundamentals)
  const bgColor = '#10b981';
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
          {data.courseCode && (
            <span className="text-xs mt-1 block opacity-80">
              {data.courseCode}
            </span>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="w-2 h-2 !bg-gray-600" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-gray-600" />
    </>
  );
});

CourseNode.displayName = 'CourseNode';
