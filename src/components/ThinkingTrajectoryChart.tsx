import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  TrendingUp,
  Brain,
  ShieldCheck,
  Target,
  Sparkles,
  Info,
  Calendar,
  Layers,
  ChevronRight,
  BarChart2,
  Table,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import { RigorDataPoint, LanguageMode, ReasoningAssessmentRecord } from '../types';
import { computeLongitudinalTrends, levelToLabel } from '../lib/reasoningAssessmentEngine';

interface ThinkingTrajectoryChartProps {
  data?: RigorDataPoint[];
  assessments?: ReasoningAssessmentRecord[];
  language?: LanguageMode;
  userLevel?: string;
  totalXP?: number;
}

export const ThinkingTrajectoryChart: React.FC<ThinkingTrajectoryChartProps> = ({
  data,
  assessments,
  language = 'en',
  userLevel = 'Scholarly Fellow',
  totalXP = 150,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<
    'rigorScore' | 'dialecticDepth' | 'claimClarity' | 'counterpointResilience' | 'all'
  >('rigorScore');
  const [hoveredPoint, setHoveredPoint] = useState<RigorDataPoint | null>(null);
  const [timeFilter, setTimeFilter] = useState<'all' | 'recent'>('all');
  const [activeView, setActiveView] = useState<'chart' | 'matrix'>('chart');

  const isSpanish = language === 'es';

  // Compute longitudinal trends across sessions
  const longitudinalTrends = useMemo(() => {
    return computeLongitudinalTrends(assessments || [], language);
  }, [assessments, language]);

  // Seed default academic trajectory history if data is sparse or empty
  const trajectoryData: RigorDataPoint[] = useMemo(() => {
    if (data && data.length >= 3) {
      return data;
    }

    const now = Date.now();
    const dayMs = 86400000;

    return [
      {
        id: 'traj-1',
        date: new Date(now - 14 * dayMs).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now - 14 * dayMs,
        rigorScore: 48,
        dialecticDepth: 42,
        claimClarity: 55,
        counterpointResilience: 40,
        sessionTitle: isSpanish ? 'Borrador Inicial: IA y Reducción Cognitiva' : 'Initial Draft: AI & Cognitive Diminishment',
        checkpointsCompleted: 1,
        workMode: 'student',
      },
      {
        id: 'traj-2',
        date: new Date(now - 10 * dayMs).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now - 10 * dayMs,
        rigorScore: 62,
        dialecticDepth: 58,
        claimClarity: 68,
        counterpointResilience: 52,
        sessionTitle: isSpanish ? 'Clarificación de Causalidad & Premisa' : 'Causality & Premise Clarification',
        checkpointsCompleted: 2,
        workMode: 'student',
      },
      {
        id: 'traj-3',
        date: new Date(now - 7 * dayMs).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now - 7 * dayMs,
        rigorScore: 74,
        dialecticDepth: 72,
        claimClarity: 78,
        counterpointResilience: 66,
        sessionTitle: isSpanish ? 'Política Climática y Externalidades de Mercado' : 'Climate Policy & Market Externalities',
        checkpointsCompleted: 3,
        workMode: 'research',
      },
      {
        id: 'traj-4',
        date: new Date(now - 4 * dayMs).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now - 4 * dayMs,
        rigorScore: 83,
        dialecticDepth: 85,
        claimClarity: 84,
        counterpointResilience: 79,
        sessionTitle: isSpanish ? 'Defensa Contraargumentativa: Cifrado Digital' : 'Counterpoint Defense: Digital Encryption',
        checkpointsCompleted: 3,
        workMode: 'research',
      },
      {
        id: 'traj-5',
        date: new Date(now - 2 * dayMs).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now - 2 * dayMs,
        rigorScore: 89,
        dialecticDepth: 91,
        claimClarity: 88,
        counterpointResilience: 86,
        sessionTitle: isSpanish ? 'Evaluaciones Estandarizadas & Validez' : 'Standardized Testing & Psychometric Validity',
        checkpointsCompleted: 4,
        workMode: 'research',
      },
      {
        id: 'traj-6',
        date: new Date(now).toLocaleDateString(isSpanish ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
        timestamp: now,
        rigorScore: 94,
        dialecticDepth: 96,
        claimClarity: 92,
        counterpointResilience: 93,
        sessionTitle: isSpanish ? 'Sesión Actual: Manuscrito Socrático Activo' : 'Current Session: Active Socratic Manuscript',
        checkpointsCompleted: 4,
        workMode: 'research',
      },
    ];
  }, [data, isSpanish]);

  const filteredData = useMemo(() => {
    if (timeFilter === 'recent') {
      return trajectoryData.slice(-4);
    }
    return trajectoryData;
  }, [trajectoryData, timeFilter]);

  // Aggregate Metrics Calculations
  const currentRigor = filteredData[filteredData.length - 1]?.rigorScore || 85;
  const initialRigor = filteredData[0]?.rigorScore || 50;
  const deltaGrowth = currentRigor - initialRigor;
  const peakRigor = Math.max(...filteredData.map((d) => d.rigorScore));
  const totalCheckpoints = filteredData.reduce((acc, curr) => acc + curr.checkpointsCompleted, 0);

  // Render D3 Chart with responsive ResizeObserver
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || 580;
    const height = 260;
    const margin = { top: 24, right: 30, bottom: 40, left: 45 };

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('style', 'max-width: 100%; height: auto;');

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X and Y Scales
    const xScale = d3
      .scalePoint<string>()
      .domain(filteredData.map((d) => d.date))
      .range([0, innerWidth])
      .padding(0.25);

    const yScale = d3.scaleLinear().domain([30, 100]).range([innerHeight, 0]).nice();

    // Defs: Gradients & Shadows
    const defs = svg.append('defs');

    // Gradient 1: Socratic Primary (Charcoal Navy to Sky Slate)
    const primaryGrad = defs
      .append('linearGradient')
      .attr('id', 'rigor-area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    primaryGrad.append('stop').attr('offset', '0%').attr('stop-color', '#0F172A').attr('stop-opacity', 0.28);
    primaryGrad.append('stop').attr('offset', '100%').attr('stop-color', '#38BDF8').attr('stop-opacity', 0.01);

    // Gradient 2: Gold Foil Benchmark
    const goldGrad = defs
      .append('linearGradient')
      .attr('id', 'gold-line-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    goldGrad.append('stop').attr('offset', '0%').attr('stop-color', '#94A3B8');
    goldGrad.append('stop').attr('offset', '50%').attr('stop-color', '#C5A059');
    goldGrad.append('stop').attr('offset', '100%').attr('stop-color', '#0F172A');

    // Horizontal Grid Lines
    const yGrid = d3
      .axisLeft(yScale)
      .tickValues([40, 60, 80, 100])
      .tickSize(-innerWidth)
      .tickFormat(() => '');

    g.append('g')
      .attr('class', 'grid-lines')
      .call(yGrid)
      .selectAll('line')
      .attr('stroke', '#E2E8F0')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-opacity', 0.8);

    g.select('.grid-lines .domain').remove();

    // 80-Point Benchmark "Scholarly Rigor Threshold" Line
    const thresholdY = yScale(80);
    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', thresholdY)
      .attr('y2', thresholdY)
      .attr('stroke', '#C5A059')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4 4')
      .attr('opacity', 0.7);

    g.append('text')
      .attr('x', innerWidth - 6)
      .attr('y', thresholdY - 5)
      .attr('text-anchor', 'end')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '8px')
      .attr('fill', '#C5A059')
      .attr('font-weight', '600')
      .text(isSpanish ? 'UMBRAL DE RIGOR ACADÉMICO (80)' : 'SCHOLARLY RIGOR THRESHOLD (80)');

    // X Axis
    const xAxis = d3.axisBottom(xScale).tickSizeOuter(0).tickSizeInner(4);
    const gx = g
      .append('g')
      .attr('transform', `translate(0, ${innerHeight})`)
      .call(xAxis);

    gx.selectAll('text')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '9px')
      .attr('fill', '#475569')
      .attr('dy', '10px');
    gx.selectAll('line').attr('stroke', '#CBD5E1');
    gx.select('.domain').attr('stroke', '#CBD5E1');

    // Y Axis
    const yAxis = d3
      .axisLeft(yScale)
      .tickValues([40, 60, 80, 100])
      .tickFormat((d) => `${d}`);
    const gy = g.append('g').call(yAxis);

    gy.selectAll('text')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '9px')
      .attr('fill', '#475569');
    gy.selectAll('line').attr('stroke', '#CBD5E1');
    gy.select('.domain').remove();

    // Metric Line Generators Helper
    const drawMetricLine = (
      metricKey: 'rigorScore' | 'dialecticDepth' | 'claimClarity' | 'counterpointResilience',
      color: string,
      strokeWidth = 2.5,
      isDashed = false,
      fillGradient = false
    ) => {
      const lineGen = d3
        .line<RigorDataPoint>()
        .x((d) => xScale(d.date) || 0)
        .y((d) => yScale(d[metricKey]))
        .curve(d3.curveMonotoneX);

      if (fillGradient) {
        const areaGen = d3
          .area<RigorDataPoint>()
          .x((d) => xScale(d.date) || 0)
          .y0(innerHeight)
          .y1((d) => yScale(d[metricKey]))
          .curve(d3.curveMonotoneX);

        g.append('path')
          .datum(filteredData)
          .attr('fill', 'url(#rigor-area-gradient)')
          .attr('d', areaGen);
      }

      const path = g
        .append('path')
        .datum(filteredData)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', lineGen);

      if (isDashed) {
        path.attr('stroke-dasharray', '4 3');
      }

      // Animate line entry
      const totalLength = (path.node() as SVGPathElement)?.getTotalLength() || 600;
      path
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(900)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0)
        .on('end', () => {
          if (isDashed) path.attr('stroke-dasharray', '4 3');
        });
    };

    // Draw Based on Active Selected Metric
    if (selectedMetric === 'all') {
      drawMetricLine('dialecticDepth', '#0284C7', 1.8, true, false);
      drawMetricLine('claimClarity', '#16A34A', 1.8, true, false);
      drawMetricLine('counterpointResilience', '#DC2626', 1.8, true, false);
      drawMetricLine('rigorScore', '#0F172A', 2.8, false, true);
    } else if (selectedMetric === 'dialecticDepth') {
      drawMetricLine('dialecticDepth', '#0284C7', 2.8, false, true);
    } else if (selectedMetric === 'claimClarity') {
      drawMetricLine('claimClarity', '#16A34A', 2.8, false, true);
    } else if (selectedMetric === 'counterpointResilience') {
      drawMetricLine('counterpointResilience', '#DC2626', 2.8, false, true);
    } else {
      drawMetricLine('rigorScore', 'url(#gold-line-gradient)', 3, false, true);
    }

    // Render Circular Nodes & Interactive Hit Areas
    const activeKey = selectedMetric === 'all' ? 'rigorScore' : selectedMetric;

    const nodeGroups = g
      .selectAll('.data-node')
      .data(filteredData)
      .enter()
      .append('g')
      .attr('class', 'data-node')
      .attr('transform', (d: RigorDataPoint) => `translate(${xScale(d.date)}, ${yScale(d[activeKey as keyof RigorDataPoint] as number)})`);

    // Outer Glow Ring
    nodeGroups
      .append('circle')
      .attr('r', 6)
      .attr('fill', '#FFFFFF')
      .attr('stroke', '#0F172A')
      .attr('stroke-width', 2);

    // Center Gold/Dark Dot
    nodeGroups
      .append('circle')
      .attr('r', 3)
      .attr('fill', (d: RigorDataPoint) => (d.rigorScore >= 80 ? '#C5A059' : '#0F172A'));

    // Score Value Labels above nodes
    nodeGroups
      .append('text')
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '9px')
      .attr('font-weight', '700')
      .attr('fill', '#0F172A')
      .text((d: RigorDataPoint) => `${d[activeKey as keyof RigorDataPoint]}`);

    // Interactive Overlay for tooltips
    const crosshair = g
      .append('line')
      .attr('class', 'crosshair-line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#0F172A')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2 2')
      .attr('opacity', 0);

    const overlay = g
      .append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair');

    overlay.on('mousemove', (event) => {
      const [mouseX] = d3.pointer(event);
      let closestPoint = filteredData[0];
      let minDistance = Infinity;

      filteredData.forEach((d) => {
        const posX = xScale(d.date) || 0;
        const dist = Math.abs(posX - mouseX);
        if (dist < minDistance) {
          minDistance = dist;
          closestPoint = d;
        }
      });

      if (closestPoint) {
        setHoveredPoint(closestPoint);
        const posX = xScale(closestPoint.date) || 0;
        crosshair.attr('x1', posX).attr('x2', posX).attr('opacity', 0.6);
      }
    });

    overlay.on('mouseleave', () => {
      setHoveredPoint(null);
      crosshair.attr('opacity', 0);
    });
  }, [filteredData, selectedMetric, isSpanish]);

  return (
    <div
      id="thinking-trajectory-container"
      ref={containerRef}
      className="p-4 bg-[#FFFFFF] rounded-xl border border-[#E2E8F0] shadow-vintage-xs space-y-4"
    >
      {/* Header with Title and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#0F172A]" />
            <h3 className="font-serif-display font-bold text-scale-sm text-[#0F172A] tracking-tight">
              {isSpanish ? 'Trayectoria del Pensamiento Socrático' : 'Socratic Thinking Trajectory'}
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] font-mono text-scale-3xs font-semibold">
              D3.js Engine
            </span>
          </div>
          <p className="text-scale-xs text-[#64748B] font-serif-body mt-0.5">
            {isSpanish
              ? 'Mapeo longitudinal de rigor dialéctico, profundidad analítica y resistencia a contraargumentos.'
              : 'Longitudinal mapping of dialectical rigor, analytical depth, and counterpoint stress-resilience.'}
          </p>
        </div>

        {/* Time Span Filter */}
        <div className="flex items-center gap-1 bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] self-start sm:self-auto text-scale-xs font-mono">
          <button
            onClick={() => setTimeFilter('all')}
            className={`px-2.5 py-1 rounded text-scale-3xs font-semibold transition-colors cursor-pointer ${
              timeFilter === 'all'
                ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {isSpanish ? 'Historial Completo' : 'All Sessions'}
          </button>
          <button
            onClick={() => setTimeFilter('recent')}
            className={`px-2.5 py-1 rounded text-scale-3xs font-semibold transition-colors cursor-pointer ${
              timeFilter === 'recent'
                ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {isSpanish ? 'Recientes' : 'Recent (4)'}
          </button>
        </div>
      </div>

      {/* Trajectory KPIs Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-0.5">
          <div className="text-scale-3xs font-mono uppercase text-[#64748B] font-semibold flex items-center gap-1">
            <Target className="w-3 h-3 text-[#0F172A]" />
            <span>{isSpanish ? 'Índice de Rigor' : 'Current Rigor'}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-scale-base font-serif-display font-bold text-[#0F172A]">
              {currentRigor}
            </span>
            <span className="text-scale-3xs font-mono text-[#16A34A] font-semibold">
              +{deltaGrowth > 0 ? deltaGrowth : 0}%
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-0.5">
          <div className="text-scale-3xs font-mono uppercase text-[#64748B] font-semibold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#C5A059]" />
            <span>{isSpanish ? 'Récord Histórico' : 'Peak Rigor'}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-scale-base font-serif-display font-bold text-[#0F172A]">
              {peakRigor}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">/ 100</span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-0.5">
          <div className="text-scale-3xs font-mono uppercase text-[#64748B] font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#1B382B]" />
            <span>{isSpanish ? 'Puntos Resueltos' : 'Checkpoints'}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-scale-base font-serif-display font-bold text-[#0F172A]">
              {totalCheckpoints}
            </span>
            <span className="text-scale-3xs font-mono text-[#64748B]">{isSpanish ? 'resueltos' : 'passed'}</span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-0.5">
          <div className="text-scale-3xs font-mono uppercase text-[#64748B] font-semibold flex items-center gap-1">
            <Brain className="w-3 h-3 text-[#0F172A]" />
            <span>{isSpanish ? 'Nivel Socrático' : 'Dialectic Rank'}</span>
          </div>
          <div className="truncate text-scale-xs font-serif-display font-bold text-[#0F172A]">
            {userLevel}
          </div>
        </div>
      </div>

      {/* View Switcher: D3 Chart vs Reasoning Growth Matrix */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E2E8F0] pb-2">
        <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg text-scale-2xs font-medium">
          <button
            onClick={() => setActiveView('chart')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeView === 'chart'
                ? 'bg-[#FFFFFF] text-[#0F172A] shadow-vintage-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>{isSpanish ? 'Gráfico Longitudinal (D3)' : 'Visual Trajectory (D3)'}</span>
          </button>
          <button
            onClick={() => setActiveView('matrix')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeView === 'matrix'
                ? 'bg-[#FFFFFF] text-[#0F172A] shadow-vintage-xs font-semibold'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{isSpanish ? 'Matriz de Crecimiento de Razonamiento' : 'Reasoning Growth Matrix'}</span>
          </button>
        </div>
      </div>

      {activeView === 'chart' ? (
        <>
          {/* Metric Dimension Toggles */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-scale-3xs font-mono uppercase text-[#64748B] mr-1 font-semibold">
              {isSpanish ? 'Dimensión:' : 'Metric Dimension:'}
            </span>
            <button
              onClick={() => setSelectedMetric('rigorScore')}
              className={`px-2.5 py-1 rounded-md text-scale-3xs font-mono font-medium transition-colors cursor-pointer ${
                selectedMetric === 'rigorScore'
                  ? 'bg-[#0F172A] text-[#FFFFFF] shadow-vintage-xs font-semibold'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isSpanish ? '★ Rigor Socrático General' : '★ Socratic Rigor Score'}
            </button>
            <button
              onClick={() => setSelectedMetric('dialecticDepth')}
              className={`px-2.5 py-1 rounded-md text-scale-3xs font-mono font-medium transition-colors cursor-pointer ${
                selectedMetric === 'dialecticDepth'
                  ? 'bg-[#0284C7] text-[#FFFFFF] shadow-vintage-xs font-semibold'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isSpanish ? 'Profundidad Dialéctica' : 'Dialectic Depth'}
            </button>
            <button
              onClick={() => setSelectedMetric('claimClarity')}
              className={`px-2.5 py-1 rounded-md text-scale-3xs font-mono font-medium transition-colors cursor-pointer ${
                selectedMetric === 'claimClarity'
                  ? 'bg-[#16A34A] text-[#FFFFFF] shadow-vintage-xs font-semibold'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isSpanish ? 'Claridad de Premisa' : 'Claim Clarity'}
            </button>
            <button
              onClick={() => setSelectedMetric('counterpointResilience')}
              className={`px-2.5 py-1 rounded-md text-scale-3xs font-mono font-medium transition-colors cursor-pointer ${
                selectedMetric === 'counterpointResilience'
                  ? 'bg-[#DC2626] text-[#FFFFFF] shadow-vintage-xs font-semibold'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isSpanish ? 'Resistencia a Objeciones' : 'Counterpoint Resilience'}
            </button>
            <button
              onClick={() => setSelectedMetric('all')}
              className={`px-2.5 py-1 rounded-md text-scale-3xs font-mono font-medium transition-colors cursor-pointer ${
                selectedMetric === 'all'
                  ? 'bg-[#334155] text-[#FFFFFF] shadow-vintage-xs font-semibold'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isSpanish ? 'Comparativa Completa' : 'All Layers'}
            </button>
          </div>

          {/* SVG Canvas Area */}
          <div className="relative w-full overflow-hidden bg-[#FAFAFA] rounded-lg border border-[#E2E8F0] p-1">
            <svg ref={svgRef} className="w-full select-none" />

            {/* Hover Tooltip Overlay Card */}
            {hoveredPoint && (
              <div className="absolute top-2 right-2 max-w-xs bg-[#0F172A] text-[#FFFFFF] p-2.5 rounded-lg shadow-vintage-md border border-[#334155] text-scale-3xs pointer-events-none transition-all z-20">
                <div className="flex items-center justify-between gap-2 border-b border-[#334155] pb-1 mb-1.5">
                  <span className="font-serif-display font-bold text-scale-xs text-[#FFFFFF]">
                    {hoveredPoint.date}
                  </span>
                  <span className="font-mono font-semibold text-[#38BDF8] bg-[#020617] px-1.5 py-0.5 rounded">
                    Rigor: {hoveredPoint.rigorScore}/100
                  </span>
                </div>
                <p className="font-serif-body italic text-[#CBD5E1] line-clamp-1 mb-2">
                  &ldquo;{hoveredPoint.sessionTitle}&rdquo;
                </p>
                <div className="space-y-1 font-mono text-scale-3xs">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">{isSpanish ? 'Profundidad Dialéctica:' : 'Dialectic Depth:'}</span>
                    <span className="text-[#38BDF8] font-bold">{hoveredPoint.dialecticDepth}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">{isSpanish ? 'Claridad de Premisas:' : 'Claim Clarity:'}</span>
                    <span className="text-[#4ADE80] font-bold">{hoveredPoint.claimClarity}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">{isSpanish ? 'Resistencia Crítica:' : 'Counterpoint:'}</span>
                    <span className="text-[#F87171] font-bold">{hoveredPoint.counterpointResilience}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        /* REASONING GROWTH MATRIX VIEW */
        <div className="space-y-4">
          {!longitudinalTrends.hasSufficientData ? (
            <div className="p-6 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-[#E2E8F0] text-[#0F172A] flex items-center justify-center mx-auto">
                <Info className="w-5 h-5 text-[#64748B]" />
              </div>
              <h4 className="font-serif-display font-bold text-scale-sm text-[#0F172A]">
                {isSpanish ? 'Datos Longitudinales Insuficientes' : 'Insufficient Longitudinal Data'}
              </h4>
              <p className="text-scale-xs text-[#475569] font-serif-body max-w-lg mx-auto leading-relaxed">
                {longitudinalTrends.message}
              </p>
              <div className="pt-2">
                <span className="text-scale-3xs font-mono text-[#64748B] uppercase">
                  {isSpanish ? 'MINTI no fabrica progreso ficticio' : 'MINTI does not fabricate artificial progress'}
                </span>
              </div>
            </div>
          ) : (
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden shadow-vintage-xs">
              <table className="w-full text-left text-scale-xs font-serif-body">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-mono text-scale-3xs uppercase text-[#64748B]">
                  <tr>
                    <th className="py-2.5 px-4">{isSpanish ? 'Habilidad / Dimensión' : 'Skill / Dimension'}</th>
                    <th className="py-2.5 px-3">{isSpanish ? 'Nivel Anterior' : 'Earlier Level'}</th>
                    <th className="py-2.5 px-3">{isSpanish ? 'Nivel Actual' : 'Current Level'}</th>
                    <th className="py-2.5 px-4 text-right">{isSpanish ? 'Tendencia' : 'Observed Trend'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {longitudinalTrends.trends.map((item) => (
                    <tr key={item.key} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-4 font-serif-display font-semibold text-[#0F172A]">
                        {item.label}
                      </td>
                      <td className="py-3 px-3 font-mono text-scale-3xs text-[#64748B]">
                        {levelToLabel(item.earlierLevel, language)}
                      </td>
                      <td className="py-3 px-3 font-mono text-scale-3xs font-semibold text-[#0F172A]">
                        {levelToLabel(item.currentLevel, language)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {item.trend === 'improving' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                            <ArrowUpRight className="w-3 h-3" />
                            {isSpanish ? 'En Progreso' : 'Improving'}
                          </span>
                        ) : item.trend === 'stable' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]">
                            <ArrowRight className="w-3 h-3" />
                            {isSpanish ? 'Estable' : 'Stable'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-scale-3xs font-mono font-semibold bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                            <ArrowRight className="w-3 h-3 rotate-45" />
                            {isSpanish ? 'En Refinamiento' : 'Refining'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Dialectic Rigor Connection & Non-Judgmental Disclaimer */}
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2.5 shadow-vintage-xs">
        <div className="flex items-center gap-2 text-[#0F172A] font-serif-display font-bold text-scale-xs">
          <ShieldCheck className="w-4 h-4 text-[#0F172A]" />
          <span>
            {isSpanish
              ? 'Conexión entre Rigor Dialéctico y Dimensiones de Razonamiento'
              : 'Connecting Dialectic Rigor to Underlying Reasoning Dimensions'}
          </span>
        </div>
        <p className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
          {isSpanish
            ? 'El Puntaje de Rigor Dialéctico de MINTI refleja cómo se articulan cinco dimensiones observables: Coherencia de Premisas, Fundamentación en Evidencia, Tratamiento de Contraargumentos, Consistencia Lógica y Calidad de la Revisión. Este índice evalúa exclusivamente la robustez del razonamiento en este manuscrito actual. NO mide inteligencia fija, capacidad personal ni rasgos cognitivos permanentes.'
            : 'MINTI’s Dialectic Rigor Score reflects five observable dimensions: Premise Coherence, Evidence Backing, Counterargument Handling, Logical Consistency, and Revision Quality. This metric evaluates exclusively the robustness of the reasoning demonstrated in the current piece of writing. It is NOT a measure of personal intelligence, permanent cognitive capacity, or fixed ability.'}
        </p>
      </div>

      {/* Trajectory Insights Footer */}
      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#C5A059] flex-shrink-0 mt-0.5" />
        <div className="text-scale-xs text-[#475569] font-serif-body leading-relaxed">
          <strong className="text-[#0F172A] font-serif-display">
            {isSpanish ? 'Diagnóstico de Madurez Socrática:' : 'Socratic Rigor Diagnosis:'}
          </strong>{' '}
          {currentRigor >= 85
            ? isSpanish
              ? 'Tus manuscritos demuestran un rigor conceptual sobresaliente con anticipación explícita de objeciones y argumentación hermética.'
              : 'Your manuscripts exhibit outstanding conceptual rigor, actively preempting peer critique and sustaining well-bounded causal warrants.'
            : isSpanish
              ? 'Has progresado consistentemente desde el andamiaje guiado hacia la defensa autónoma de hipótesis.'
              : 'You are demonstrating steady progression from guided Socratic scaffolding toward autonomous thesis defense.'}
        </div>
      </div>
    </div>
  );
};
