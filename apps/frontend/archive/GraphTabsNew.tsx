import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

function GraphVisualization2D() {
  return (
    <div style={{ padding: '20px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
      <h3 style={{ marginTop: 0, color: '#1f2937' }}>2D Graph View</h3>
      <div style={{ 
        height: '400px', 
        background: '#f9fafb', 
        border: '1px dashed #d1d5db',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280'
      }}>
        2D Force Graph visualization will be rendered here
      </div>
    </div>
  );
}

function GraphVisualization3D() {
  return (
    <div style={{ padding: '20px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
      <h3 style={{ marginTop: 0, color: '#1f2937' }}>3D Graph View</h3>
      <div style={{ 
        height: '400px', 
        background: '#f9fafb', 
        border: '1px dashed #d1d5db',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280'
      }}>
        3D Force Graph visualization will be rendered here
      </div>
    </div>
  );
}

function CosmographVisualization() {
  return (
    <div style={{ padding: '20px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
      <h3 style={{ marginTop: 0, color: '#1f2937' }}>Cosmograph View</h3>
      <div style={{ 
        height: '400px', 
        background: '#f9fafb', 
        border: '1px dashed #d1d5db',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280'
      }}>
        Cosmograph GPU-accelerated visualization will be rendered here
      </div>
    </div>
  );
}

function TemporalVisualization() {
  return (
    <div style={{ padding: '20px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
      <h3 style={{ marginTop: 0, color: '#1f2937' }}>Temporal View</h3>
      <div style={{ 
        height: '400px', 
        background: '#f9fafb', 
        border: '1px dashed #d1d5db',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280'
      }}>
        Time-based graph visualization will be rendered here
      </div>
    </div>
  );
}

export default function GraphTabs() {
  const [activeTab, setActiveTab] = useState('2d');

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', margin: '0 0 0.5rem 0' }}>
          Graph Visualization
        </h1>
        <p style={{ color: '#6b7280', margin: 0 }}>
          Explore your knowledge graph in different visualization modes
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="2d">2D View</TabsTrigger>
          <TabsTrigger value="3d">3D View</TabsTrigger>
          <TabsTrigger value="cosmograph">Cosmograph</TabsTrigger>
          <TabsTrigger value="temporal">Temporal</TabsTrigger>
        </TabsList>

        <TabsContent value="2d">
          <GraphVisualization2D />
        </TabsContent>

        <TabsContent value="3d">
          <GraphVisualization3D />
        </TabsContent>

        <TabsContent value="cosmograph">
          <CosmographVisualization />
        </TabsContent>

        <TabsContent value="temporal">
          <TemporalVisualization />
        </TabsContent>
      </Tabs>
    </div>
  );
}