import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { Variable, Event, AnalysisResult, D3Node, D3Link } from '../../types';
import { buildD3Graph } from './graphHelpers';

type D3SimNode = D3Node & d3.SimulationNodeDatum;
type D3SimLink = Omit<D3Link, 'source' | 'target'> & d3.SimulationLinkDatum<D3SimNode>;

export function useD3Graph(
  svgRef: React.RefObject<SVGSVGElement | null>,
  containerRef: React.RefObject<HTMLDivElement | null>,
  variables: Variable[],
  events: Event[],
  analysisResults: AnalysisResult[],
  selectedEventId: string | null,
  onNodeClick: (nodeId: string, nodeType: 'event' | 'variable') => void,
  onNodeDoubleClick: (nodeId: string, nodeType: 'event' | 'variable') => void,
  onPositionUpdate: (id: string, position: { x: number; y: number }) => void
): void {
  const simulationRef = useRef<d3.Simulation<D3SimNode, D3SimLink> | null>(null);
  const initializedRef = useRef(false);

  // Key for detecting node additions/removals
  const nodeKey = variables.map((v) => v.id).join(',') + '|' + events.map((e) => e.id).join(',');

  // Main effect: re-run when nodes are added/removed
  useEffect(() => {
    const svg = svgRef.current;
    const container = containerRef.current;
    if (!svg || !container) return;

    // Clean up previous simulation
    if (simulationRef.current) {
      simulationRef.current.stop();
      simulationRef.current = null;
    }

    // Clear all SVG content
    d3.select(svg).selectAll('*').remove();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const { nodes: rawNodes, links: rawLinks } = buildD3Graph(
      variables,
      events,
      analysisResults,
      selectedEventId
    );

    if (rawNodes.length === 0 && rawLinks.length === 0) {
      initializedRef.current = false;
      return;
    }

    // Convert to simulation nodes, respecting fixed positions
    const simNodes: D3SimNode[] = rawNodes.map((n) => {
      const event = events.find((e) => e.id === n.id);
      const node: D3SimNode = { ...n };
      if (event?.position) {
        node.fx = event.position.x;
        node.fy = event.position.y;
        node.x = event.position.x;
        node.y = event.position.y;
      }
      return node;
    });

    const nodeById = new Map<string, D3SimNode>(simNodes.map((n) => [n.id, n]));

    const simLinks: D3SimLink[] = rawLinks
      .filter((l) => nodeById.has(l.source) && nodeById.has(l.target))
      .map((l) => ({
        source: l.source,
        target: l.target,
        linkType: l.linkType,
      }));

    // Build SVG structure
    const svgSel = d3.select(svg);

    // Defs: arrowhead marker
    const defs = svgSel.append('defs');
    defs
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#6b7280');

    defs
      .append('marker')
      .attr('id', 'arrowhead-followup')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#a78bfa');

    // Zoom container
    const zoomContainer = svgSel.append('g').attr('class', 'zoom-container');

    // Zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        zoomContainer.attr('transform', event.transform);
      });

    svgSel.call(zoom);

    // Links
    const linkGroup = zoomContainer.append('g').attr('class', 'links');
    const linkSel = linkGroup
      .selectAll<SVGLineElement, D3SimLink>('line')
      .data(simLinks)
      .join('line')
      .attr('class', (d) => `link-${d.linkType}`)
      .attr('stroke-width', 1.5)
      .attr('marker-end', (d) =>
        d.linkType === 'followup' ? 'url(#arrowhead-followup)' : 'url(#arrowhead)'
      );

    // Node groups
    const nodeGroup = zoomContainer.append('g').attr('class', 'nodes');
    const nodeSel = nodeGroup
      .selectAll<SVGGElement, D3SimNode>('g')
      .data(simNodes, (d) => d.id)
      .join('g')
      .attr(
        'class',
        (d) =>
          `node-${d.nodeType} ${d.nodeType === 'event' ? d.cssClass : ''}`
      )
      .style('cursor', 'pointer');

    // Event nodes: circle r=22
    nodeSel
      .filter((d) => d.nodeType === 'event')
      .append('circle')
      .attr('r', 22);

    // Variable nodes: circle r=16
    nodeSel
      .filter((d) => d.nodeType === 'variable')
      .append('circle')
      .attr('r', 16);

    // Labels for all nodes
    nodeSel
      .append('text')
      .attr('class', 'node-label')
      .attr('dy', '0.35em')
      .attr('text-anchor', 'middle')
      .text((d) => {
        const maxLen = d.nodeType === 'event' ? 10 : 8;
        return d.label.length > maxLen ? d.label.slice(0, maxLen - 1) + '…' : d.label;
      });

    // Click and double-click handlers
    nodeSel.on('click', (event: MouseEvent, d) => {
      event.stopPropagation();
      onNodeClick(d.id, d.nodeType);
    });

    nodeSel.on('dblclick', (event: MouseEvent, d) => {
      event.stopPropagation();
      onNodeDoubleClick(d.id, d.nodeType);
    });

    // Drag behavior (event nodes only)
    const drag = d3
      .drag<SVGGElement, D3SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x ?? 0;
        d.fy = d.y ?? 0;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        // Keep fixed position after drag
        d.fx = event.x;
        d.fy = event.y;
        onPositionUpdate(d.id, { x: event.x, y: event.y });
      });

    nodeSel.filter((d) => d.nodeType === 'event').call(drag);

    // Force simulation
    const simulation = d3
      .forceSimulation<D3SimNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<D3SimNode, D3SimLink>(simLinks)
          .id((d) => d.id)
          .distance(120)
      )
      .force('charge', d3.forceManyBody<D3SimNode>().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<D3SimNode>().radius(40));

    simulation.on('tick', () => {
      linkSel
        .attr('x1', (d) => (d.source as D3SimNode).x ?? 0)
        .attr('y1', (d) => (d.source as D3SimNode).y ?? 0)
        .attr('x2', (d) => (d.target as D3SimNode).x ?? 0)
        .attr('y2', (d) => (d.target as D3SimNode).y ?? 0);

      nodeSel.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    simulationRef.current = simulation;
    initializedRef.current = true;

    return () => {
      simulation.stop();
      simulationRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeKey]);

  // Separate effect: update CSS classes when selection or analysis results change — no full reinit
  useEffect(() => {
    if (!svgRef.current || !initializedRef.current) return;

    const { nodes: updatedNodes } = buildD3Graph(
      variables,
      events,
      analysisResults,
      selectedEventId
    );

    const classMap = new Map(updatedNodes.map((n) => [n.id, n.cssClass]));

    d3.select(svgRef.current)
      .selectAll<SVGGElement, D3SimNode>('.node-event')
      .attr('class', (d) => {
        const cls = classMap.get(d.id) ?? 'normal';
        return `node-event ${cls}`;
      });
  }, [selectedEventId, analysisResults, variables, events]);
}
