import React, { useState, useEffect } from 'react';
import { Node } from 'reactflow';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface NodeConfigPanelProps {
  node: Node;
  onConfigChange: (config: any) => void;
}

export default function NodeConfigPanel({ node, onConfigChange }: NodeConfigPanelProps) {
  const [config, setConfig] = useState(node.data.config || {});

  useEffect(() => {
    setConfig(node.data.config || {});
  }, [node]);

  const updateConfig = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onConfigChange(newConfig);
  };

  const renderConfigFields = () => {
    switch (node.type) {
      case 'userQuery':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={config.description || ''}
                onChange={(e) => updateConfig('description', e.target.value)}
                placeholder="Describe this entry point"
              />
            </div>
          </div>
        );

      case 'knowledgeBase':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="collection_name">Collection Name</Label>
              <Input
                id="collection_name"
                value={config.collection_name || ''}
                onChange={(e) => updateConfig('collection_name', e.target.value)}
                placeholder="ChromaDB collection name"
              />
            </div>
            <div>
              <Label htmlFor="top_k">Top-K Results</Label>
              <Input
                id="top_k"
                type="number"
                value={config.top_k || 5}
                onChange={(e) => updateConfig('top_k', parseInt(e.target.value) || 5)}
                min="1"
                max="20"
              />
            </div>
          </div>
        );

      case 'llmEngine':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="model">Model</Label>
              <Select
                value={config.model || 'gpt-3.5-turbo'}
                onValueChange={(value) => updateConfig('model', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                  <SelectItem value="gpt-4">GPT-4</SelectItem>
                  <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="prompt">Custom System Prompt</Label>
              <Textarea
                id="prompt"
                value={config.prompt || ''}
                onChange={(e) => updateConfig('prompt', e.target.value)}
                placeholder="You are a helpful AI assistant..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="temperature">Temperature</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={config.temperature || 0.7}
                onChange={(e) => updateConfig('temperature', parseFloat(e.target.value) || 0.7)}
              />
            </div>
            <div>
              <Label htmlFor="max_tokens">Max Tokens</Label>
              <Input
                id="max_tokens"
                type="number"
                value={config.max_tokens || 1000}
                onChange={(e) => updateConfig('max_tokens', parseInt(e.target.value) || 1000)}
                min="1"
                max="4000"
              />
            </div>
          </div>
        );

      case 'output':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="format">Output Format</Label>
              <Select
                value={config.format || 'text'}
                onValueChange={(value) => updateConfig('format', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Plain Text</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-sm text-gray-500">
            No configuration available for this node type.
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {node.data.label} Config
        </CardTitle>
      </CardHeader>
      <CardContent>
        {renderConfigFields()}
      </CardContent>
    </Card>
  );
}