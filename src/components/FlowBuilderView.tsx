import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Copy,
  Flag,
  LayoutGrid,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ExportEventLog,
  FlowDefinition,
  FlowEdge,
  FlowNode,
  WorkbenchProjectState,
} from '../types/workbench';
import { ScreenPreviewRenderer } from './ScreenPreviewRenderer';

interface FlowBuilderViewProps {
  state: WorkbenchProjectState;
  onSelectFlow: (flowId: string) => void;
  onCreateFlow: (name: string) => void;
  onDuplicateFlow: (flowId: string) => void;
  onDeleteFlow: (flowId: string) => void;
  onUpdateFlow: (flow: FlowDefinition) => void;
}

const NODE_WIDTH = 220;
const NODE_HEIGHT = 112;

export const FlowBuilderView: React.FC<FlowBuilderViewProps> = ({
  state,
  onSelectFlow,
  onCreateFlow,
  onDuplicateFlow,
  onDeleteFlow,
  onUpdateFlow,
}) => {
  const flow = useMemo(
    () => state.flows.find((f) => f.id === state.activeFlowId) || state.flows[0],
    [state.flows, state.activeFlowId]
  );

  const activeTheme = useMemo(
    () => state.themes.find((t) => t.id === state.previewConfig.themeId) || state.themes[0],
    [state.themes, state.previewConfig.themeId]
  );

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(flow?.nodes[0]?.id || null);
  const [dragState, setDragState] = useState<
    | { type: 'node'; nodeId: string; startX: number; startY: number; origX: number; origY: number }
    | { type: 'pan'; startX: number; startY: number; origPanX: number; origPanY: number }
    | null
  >(null);

  const [newFlowName, setNewFlowName] = useState('');
  const [showNewFlow, setShowNewFlow] = useState(false);
  const [addScreenId, setAddScreenId] = useState(state.screens[0]?.id || '');
  const [newEdgeEvent, setNewEdgeEvent] = useState('');
  const [newEdgeTarget, setNewEdgeTarget] = useState('');

  // Flow Runner state
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [runnerStack, setRunnerStack] = useState<string[]>([]);
  const [eventLog, setEventLog] = useState<ExportEventLog[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);

  if (!flow) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center space-y-4">
        <h2 className="text-lg font-semibold">No flows created yet</h2>
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Create a flow to connect registered Compose screens with named events and test navigation interactively.
        </p>
        <button
          type="button"
          onClick={() => onCreateFlow('Primary User Flow')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
        >
          Create First Flow
        </button>
      </div>
    );
  }

  const selectedNode = flow.nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedScreen = selectedNode
    ? state.screens.find((s) => s.id === selectedNode.screenId) || null
    : null;

  // Validation diagnostics
  const missingScreens = flow.nodes.filter((n) => !state.screens.some((s) => s.id === n.screenId));
  const hasStart = flow.nodes.some((n) => n.isStart);
  const unconnectedEvents: Array<{ nodeLabel: string; eventName: string }> = [];
  for (const node of flow.nodes) {
    const scr = state.screens.find((s) => s.id === node.screenId);
    if (!scr) continue;
    for (const ev of scr.events) {
      if (!flow.edges.some((e) => e.sourceNodeId === node.id && e.eventName === ev)) {
        unconnectedEvents.push({ nodeLabel: node.label, eventName: ev });
      }
    }
  }

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    setSelectedNodeId(null);
    setDragState({
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    });
  };

  const handlePointerDownNode = (e: React.PointerEvent, node: FlowNode) => {
    e.stopPropagation();
    setSelectedNodeId(node.id);
    setDragState({
      type: 'node',
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    if (dragState.type === 'pan') {
      setPan({
        x: dragState.origPanX + (e.clientX - dragState.startX),
        y: dragState.origPanY + (e.clientY - dragState.startY),
      });
    } else {
      const dx = (e.clientX - dragState.startX) / zoom;
      const dy = (e.clientY - dragState.startY) / zoom;
      const nextNodes = flow.nodes.map((n) =>
        n.id === dragState.nodeId
          ? { ...n, x: Math.max(0, Math.round(dragState.origX + dx)), y: Math.max(0, Math.round(dragState.origY + dy)) }
          : n
      );
      onUpdateFlow({ ...flow, nodes: nextNodes });
    }
  };

  const handlePointerUp = () => setDragState(null);

  const handleAddNode = () => {
    const scr = state.screens.find((s) => s.id === addScreenId);
    if (!scr) return;
    const node: FlowNode = {
      id: `node-${Date.now()}`,
      screenId: scr.id,
      label: scr.name,
      x: 100 + (flow.nodes.length % 3) * 260,
      y: 80 + Math.floor(flow.nodes.length / 3) * 160,
      isStart: flow.nodes.length === 0,
    };
    onUpdateFlow({ ...flow, nodes: [...flow.nodes, node] });
    setSelectedNodeId(node.id);
  };

  const handleAutoOrganize = () => {
    const organized = flow.nodes.map((n, i) => ({
      ...n,
      x: 70 + (i % 3) * 300,
      y: 80 + Math.floor(i / 3) * 190,
    }));
    setPan({ x: 0, y: 0 });
    setZoom(1);
    onUpdateFlow({ ...flow, nodes: organized });
  };

  const handleSetStartNode = (nodeId: string) => {
    onUpdateFlow({
      ...flow,
      nodes: flow.nodes.map((n) => ({ ...n, isStart: n.id === nodeId })),
    });
  };

  const handleDeleteNode = (nodeId: string) => {
    onUpdateFlow({
      ...flow,
      nodes: flow.nodes.filter((n) => n.id !== nodeId),
      edges: flow.edges.filter((e) => e.sourceNodeId !== nodeId && e.targetNodeId !== nodeId),
    });
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
  };

  const handleAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNode || !newEdgeEvent.trim() || !newEdgeTarget) return;
    const edge: FlowEdge = {
      id: `edge-${Date.now()}`,
      sourceNodeId: selectedNode.id,
      targetNodeId: newEdgeTarget,
      eventName: newEdgeEvent.trim(),
    };
    onUpdateFlow({ ...flow, edges: [...flow.edges, edge] });
    setNewEdgeEvent('');
  };

  const handleDeleteEdge = (edgeId: string) => {
    onUpdateFlow({ ...flow, edges: flow.edges.filter((e) => e.id !== edgeId) });
  };

  const startRunner = () => {
    const startNode = flow.nodes.find((n) => n.isStart) || flow.nodes[0];
    if (!startNode) return;
    setRunnerStack([startNode.id]);
    setEventLog([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour12: false }),
        screenId: startNode.screenId,
        eventName: 'flow.start',
        status: 'reset',
      },
    ]);
    setRunnerOpen(true);
  };

  const handleRunnerEvent = (eventName: string) => {
    const currentNodeId = runnerStack[runnerStack.length - 1];
    const currentNode = flow.nodes.find((n) => n.id === currentNodeId);
    if (!currentNode) return;
    const time = new Date().toLocaleTimeString([], { hour12: false });

    const edge = flow.edges.find(
      (e) => e.sourceNodeId === currentNode.id && e.eventName === eventName
    );
    if (edge) {
      const target = flow.nodes.find((n) => n.id === edge.targetNodeId);
      if (target) {
        setRunnerStack((prev) => [...prev, target.id]);
        setEventLog((prev) => [
          {
            id: `log-${Date.now()}`,
            timestamp: time,
            screenId: currentNode.screenId,
            eventName,
            targetScreenId: target.screenId,
            status: 'navigated',
          },
          ...prev,
        ]);
        return;
      }
    }

    if (eventName.endsWith('.back') && runnerStack.length > 1) {
      setRunnerStack((prev) => prev.slice(0, -1));
      setEventLog((prev) => [
        {
          id: `log-${Date.now()}`,
          timestamp: time,
          screenId: currentNode.screenId,
          eventName,
          status: 'back',
        },
        ...prev,
      ]);
      return;
    }

    setEventLog((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: time,
        screenId: currentNode.screenId,
        eventName,
        status: 'unconnected',
      },
      ...prev,
    ]);
  };

  const currentRunnerNode = flow.nodes.find((n) => n.id === runnerStack[runnerStack.length - 1]);
  const currentRunnerScreen = currentRunnerNode
    ? state.screens.find((s) => s.id === currentRunnerNode.screenId)
    : undefined;
  const currentRunnerDataset = currentRunnerScreen
    ? state.mockDatasets.find((d) => d.id === currentRunnerScreen.assignedMockDatasetId)
    : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={flow.id}
            onChange={(e) => {
              onSelectFlow(e.target.value);
              setSelectedNodeId(null);
            }}
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-medium focus:border-indigo-500 focus:outline-none"
          >
            {state.flows.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewFlow((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </button>

          <button
            type="button"
            onClick={() => onDuplicateFlow(flow.id)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Duplicate</span>
          </button>

          {state.flows.length > 1 && (
            <button
              type="button"
              onClick={() => onDeleteFlow(flow.id)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
              title="Delete flow"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          {showNewFlow && (
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFlowName.trim()) return;
                onCreateFlow(newFlowName.trim());
                setNewFlowName('');
                setShowNewFlow(false);
              }}
            >
              <input
                type="text"
                value={newFlowName}
                onChange={(e) => setNewFlowName(e.target.value)}
                placeholder="Flow name..."
                className="w-36 rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-2.5 py-1 font-medium text-white cursor-pointer"
              >
                Create
              </button>
            </form>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <select
              value={addScreenId}
              onChange={(e) => setAddScreenId(e.target.value)}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            >
              {state.screens.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddNode}
              className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              + Screen
            </button>
          </div>

          <button
            type="button"
            onClick={handleAutoOrganize}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Organize</span>
          </button>

          <div className="flex items-center rounded-md border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 tabular-nums text-[11px]">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={startRunner}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 font-medium text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Flow</span>
          </button>
        </div>
      </div>

      {/* Main Split: Canvas + Inspector / Flow Runner */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Interactive Canvas */}
        <div className="relative flex-1 min-h-[420px] overflow-hidden">
          <div
            ref={canvasRef}
            onPointerDown={handlePointerDownCanvas}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`relative h-full w-full cursor-grab active:cursor-grabbing ${
              state.ideTheme === 'dark' ? 'flow-grid-dark bg-[#0d0f14]' : 'flow-grid-light bg-slate-100'
            }`}
          >
            <div
              className="absolute inset-0 origin-top-left"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            >
              {/* SVG Edges */}
              <svg className="pointer-events-none absolute inset-0 h-[1600px] w-[2000px] overflow-visible">
                <defs>
                  <marker
                    id="arrow-head"
                    markerWidth="10"
                    markerHeight="8"
                    refX="9"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L10,4 L0,8 Z" fill="#6366f1" />
                  </marker>
                </defs>
                {flow.edges.map((edge) => {
                  const src = flow.nodes.find((n) => n.id === edge.sourceNodeId);
                  const tgt = flow.nodes.find((n) => n.id === edge.targetNodeId);
                  if (!src || !tgt) return null;
                  const x1 = src.x + NODE_WIDTH;
                  const y1 = src.y + NODE_HEIGHT / 2;
                  const x2 = tgt.x;
                  const y2 = tgt.y + NODE_HEIGHT / 2;
                  const dx = Math.max(60, Math.abs(x2 - x1) * 0.5);
                  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                  const midX = (x1 + x2) / 2;
                  const midY = (y1 + y2) / 2 - 10;

                  return (
                    <g key={edge.id}>
                      <path
                        d={d}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth={2}
                        markerEnd="url(#arrow-head)"
                      />
                      <rect
                        x={midX - 66}
                        y={midY - 12}
                        width={132}
                        height={22}
                        rx={6}
                        fill={state.ideTheme === 'dark' ? '#161922' : '#ffffff'}
                        stroke={state.ideTheme === 'dark' ? '#2d3343' : '#cbd5e1'}
                      />
                      <text
                        x={midX}
                        y={midY + 3}
                        textAnchor="middle"
                        fontSize={10}
                        fontFamily="JetBrains Mono, monospace"
                        fill={state.ideTheme === 'dark' ? '#c7d2fe' : '#4338ca'}
                      >
                        {edge.eventName}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Draggable Nodes */}
              {flow.nodes.map((node) => {
                const screen = state.screens.find((s) => s.id === node.screenId);
                const selected = node.id === selectedNodeId;
                return (
                  <div
                    key={node.id}
                    onPointerDown={(e) => handlePointerDownNode(e, node)}
                    style={{ left: node.x, top: node.y, width: NODE_WIDTH, minHeight: NODE_HEIGHT }}
                    className={`absolute rounded-xl border bg-white dark:bg-[#141821] p-3.5 select-none cursor-move transition-shadow ${
                      selected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/25'
                        : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {node.label}
                        </div>
                        <div className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {node.screenId}
                        </div>
                      </div>
                      {node.isStart && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                          <Flag className="h-3 w-3" />
                          Start
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <div>{screen ? `${screen.module} · ${screen.events.length} events` : 'Missing screen'}</div>
                      <div className="font-mono truncate">
                        {screen?.events.slice(0, 2).join(', ') || 'No events'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Validation Strip inside canvas corner */}
          {(missingScreens.length > 0 || !hasStart || unconnectedEvents.length > 0) && (
            <div className="absolute bottom-3 left-3 max-w-sm rounded-lg border border-amber-500/35 bg-white/95 dark:bg-[#141821]/95 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-300 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Flow Diagnostics</span>
              </div>
              <div className="mt-1 space-y-0.5 text-[11px]">
                {!hasStart && <div>No Start Screen designated.</div>}
                {missingScreens.length > 0 && <div>{missingScreens.length} missing screen reference(s).</div>}
                {unconnectedEvents.length > 0 && (
                  <div>{unconnectedEvents.length} unconnected event(s) — wire them in the inspector.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Inspector or Interactive Flow Runner */}
        <aside className="flex w-full shrink-0 flex-col border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] lg:w-80 lg:border-l lg:border-t-0">
          {runnerOpen ? (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Interactive Flow Runner
                </div>
                <button
                  type="button"
                  onClick={() => setRunnerOpen(false)}
                  className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  aria-label="Close runner"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2 text-[11px]">
                <button
                  type="button"
                  disabled={runnerStack.length <= 1}
                  onClick={() => {
                    if (runnerStack.length <= 1) return;
                    setRunnerStack((p) => p.slice(0, -1));
                    setEventLog((p) => [
                      {
                        id: `log-${Date.now()}`,
                        timestamp: new Date().toLocaleTimeString([], { hour12: false }),
                        screenId: currentRunnerScreen?.id || 'unknown',
                        eventName: 'nav.back',
                        status: 'back',
                      },
                      ...p,
                    ]);
                  }}
                  className="inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>Back</span>
                </button>
                <span className="font-mono text-slate-500">Depth {runnerStack.length}</span>
                <button
                  type="button"
                  onClick={startRunner}
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Phone Simulation */}
              <div className="flex flex-1 flex-col items-center justify-center bg-slate-100 dark:bg-[#0d0f14] p-4">
                <div className="h-[410px] w-[260px] overflow-hidden rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161922]">
                  {currentRunnerScreen ? (
                    <ScreenPreviewRenderer
                      screen={currentRunnerScreen}
                      theme={activeTheme}
                      colorMode={state.previewConfig.colorMode}
                      dataset={currentRunnerDataset}
                      onTriggerEvent={handleRunnerEvent}
                      compact
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-500">
                      Select a Start Screen to run this flow.
                    </div>
                  )}
                </div>
              </div>

              {/* Event Log */}
              <div className="h-40 overflow-y-auto border-t border-slate-200 dark:border-slate-800 p-3 space-y-1.5 text-[11px]">
                <div className="font-semibold text-slate-500 dark:text-slate-400">Event Log</div>
                {eventLog.map((entry) => (
                  <div key={entry.id} className="flex items-start justify-between gap-2 font-mono">
                    <span
                      className={
                        entry.status === 'unconnected'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {entry.eventName}
                      {entry.status === 'unconnected' ? ' (unconnected)' : ''}
                    </span>
                    <span className="text-slate-400 shrink-0 tabular-nums">{entry.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col overflow-y-auto p-4 space-y-5 text-xs">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Node &amp; Connection Inspector
              </div>

              {!selectedNode ? (
                <div className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Select a screen node on the canvas to rename it, set it as the Start Screen, or wire outgoing navigation events.
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400">Node Label</label>
                    <input
                      type="text"
                      value={selectedNode.label}
                      onChange={(e) =>
                        onUpdateFlow({
                          ...flow,
                          nodes: flow.nodes.map((n) =>
                            n.id === selectedNode.id ? { ...n, label: e.target.value } : n
                          ),
                        })
                      }
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSetStartNode(selectedNode.id)}
                        disabled={selectedNode.isStart}
                        className="flex-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                      >
                        {selectedNode.isStart ? 'Start Screen' : 'Set as Start'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNode(selectedNode.id)}
                        className="rounded-md border border-red-500/30 px-2.5 py-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Existing Outgoing Connections */}
                  <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Outgoing Connections
                    </div>
                    {flow.edges.filter((e) => e.sourceNodeId === selectedNode.id).length === 0 ? (
                      <div className="text-slate-400">No outgoing events wired yet.</div>
                    ) : (
                      flow.edges
                        .filter((e) => e.sourceNodeId === selectedNode.id)
                        .map((edge) => {
                          const target = flow.nodes.find((n) => n.id === edge.targetNodeId);
                          return (
                            <div
                              key={edge.id}
                              className="flex items-center justify-between gap-2 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5"
                            >
                              <div className="min-w-0">
                                <div className="truncate font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                                  {edge.eventName}
                                </div>
                                <div className="truncate text-[10px] text-slate-500">
                                  → {target?.label || 'Unknown'}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteEdge(edge.id)}
                                className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                                aria-label="Delete connection"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })
                    )}
                  </div>

                  {/* Add New Connection */}
                  <form
                    onSubmit={handleAddEdge}
                    className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4"
                  >
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Connect Event
                    </div>
                    <input
                      list="screen-events-list"
                      value={newEdgeEvent}
                      onChange={(e) => setNewEdgeEvent(e.target.value)}
                      placeholder="e.g. login.success"
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 font-mono text-[11px] focus:border-indigo-500 focus:outline-none"
                    />
                    <datalist id="screen-events-list">
                      {(selectedScreen?.events || []).map((ev) => (
                        <option key={ev} value={ev} />
                      ))}
                    </datalist>
                    <select
                      value={newEdgeTarget}
                      onChange={(e) => setNewEdgeTarget(e.target.value)}
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Target screen...</option>
                      {flow.nodes
                        .filter((n) => n.id !== selectedNode.id)
                        .map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.label}
                          </option>
                        ))}
                    </select>
                    <button
                      type="submit"
                      className="w-full rounded-md bg-indigo-600 py-1.5 font-medium text-white hover:bg-indigo-500 cursor-pointer"
                    >
                      Add Connection
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
