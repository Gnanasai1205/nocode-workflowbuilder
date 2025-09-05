import React from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { FileOutput } from 'lucide-react';

interface OutputNodeProps {
  data: {
    label: string;
    config: any;
  };
  isConnectable: boolean;
}

export default function OutputNode({ data, isConnectable }: OutputNodeProps) {
  return (
    <Card className="min-w-[200px] border-2 border-orange-400 bg-orange-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileOutput className="w-5 h-5 text-orange-600" />
          <div className="font-medium text-orange-800">{data.label}</div>
        </div>
        <div className="text-sm text-orange-600">
          Final output display
        </div>
      </CardContent>
      
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-orange-500 border-2 border-white"
      />
    </Card>
  );
}