/**
 * ⚡ EcoGrid AI - Digital Twin Smart City & Microgrid Engine
 * Real-time 2D/3D Canvas visualization rendering generation nodes, load consumers,
 * and animated moving photon/electron energy streams!
 */

export class DigitalTwinEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.connections = [];
    this.particles = [];
    this.selectedNode = null;
    this.animFrameId = null;

    this.initNodes();
    this.initConnections();
    this.initParticles();
    this.resizeCanvas();
    this.bindEvents();
    this.animate();
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.clientWidth;
    this.canvas.height = parent.clientHeight;
    this.repositionNodes();
  }

  initNodes() {
    this.nodes = [
      { id: 'substation', name: 'Central Substation Hub', type: 'HUB', icon: '⚡', xRatio: 0.5, yRatio: 0.5, powerMW: 45.2, color: '#00f2fe' },
      { id: 'solar', name: 'Solar PV Array Zone A', type: 'GEN', icon: '☀️', xRatio: 0.2, yRatio: 0.25, powerMW: 24.8, color: '#ffea00' },
      { id: 'wind', name: 'Offshore Wind Farm', type: 'GEN', icon: '💨', xRatio: 0.8, yRatio: 0.25, powerMW: 18.3, color: '#00e5ff' },
      { id: 'bess', name: 'BESS Battery Storage', type: 'STORAGE', icon: '🔋', xRatio: 0.2, yRatio: 0.75, powerMW: 4.2, color: '#00e676' },
      { id: 'city', name: 'Smart City Metro District', type: 'LOAD', icon: '🏙️', xRatio: 0.8, yRatio: 0.75, powerMW: -28.5, color: '#4facfe' },
      { id: 'ev_hub', name: 'EV Supercharger Park', type: 'LOAD', icon: '🚗', xRatio: 0.5, yRatio: 0.85, powerMW: -8.4, color: '#ff9100' },
      { id: 'factory', name: 'Eco Tech Gigafactory', type: 'LOAD', icon: '🏭', xRatio: 0.5, yRatio: 0.15, powerMW: -8.3, color: '#7928ca' }
    ];
  }

  repositionNodes() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.nodes.forEach(node => {
      node.x = node.xRatio * w;
      node.y = node.yRatio * h;
    });
  }

  initConnections() {
    this.connections = [
      { from: 'solar', to: 'substation' },
      { from: 'wind', to: 'substation' },
      { from: 'substation', to: 'bess' },
      { from: 'substation', to: 'city' },
      { from: 'substation', to: 'ev_hub' },
      { from: 'substation', to: 'factory' }
    ];
  }

  initParticles() {
    this.particles = [];
    this.connections.forEach(conn => {
      const fromNode = this.nodes.find(n => n.id === conn.from);
      const toNode = this.nodes.find(n => n.id === conn.to);
      if (fromNode && toNode) {
        for (let i = 0; i < 8; i++) {
          this.particles.push({
            from: fromNode,
            to: toNode,
            progress: Math.random(),
            speed: 0.003 + Math.random() * 0.004,
            size: 3 + Math.random() * 2,
            color: fromNode.color
          });
        }
      }
    });
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let hovered = null;
      this.nodes.forEach(node => {
        const dist = Math.hypot(node.x - mx, node.y - my);
        if (dist < 30) {
          hovered = node;
        }
      });
      this.selectedNode = hovered;
      this.canvas.style.cursor = hovered ? 'pointer' : 'default';
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Grid Lines (Background Tech Grid)
    this.drawBackgroundGrid();

    // Draw Power Connections
    this.connections.forEach(conn => {
      const fromNode = this.nodes.find(n => n.id === conn.from);
      const toNode = this.nodes.find(n => n.id === conn.to);
      if (fromNode && toNode) {
        this.ctx.beginPath();
        this.ctx.moveTo(fromNode.x, fromNode.y);
        this.ctx.lineTo(toNode.x, toNode.y);
        this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([6, 6]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      }
    });

    // Animate & Draw Energy Particles
    this.particles.forEach(p => {
      p.progress += p.speed;
      if (p.progress > 1) p.progress = 0;

      const px = p.from.x + (p.to.x - p.from.x) * p.progress;
      const py = p.from.y + (p.to.y - p.from.y) * p.progress;

      this.ctx.beginPath();
      this.ctx.arc(px, py, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = p.color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    });

    // Draw Microgrid Nodes
    const now = Date.now();
    this.nodes.forEach(node => {
      const isSelected = this.selectedNode?.id === node.id;
      const pulseRadius = 26 + Math.sin(now / 300 + node.x) * 4;

      // Pulsing outer ring
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, isSelected ? pulseRadius + 8 : pulseRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = isSelected ? 'rgba(0, 242, 254, 0.25)' : 'rgba(255, 255, 255, 0.05)';
      this.ctx.strokeStyle = node.color;
      this.ctx.lineWidth = isSelected ? 3 : 1.5;
      this.ctx.fill();
      this.ctx.stroke();

      // Node Icon & Label
      this.ctx.font = '16px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(node.icon, node.x, node.y);

      // Label below
      this.ctx.font = '600 12px Outfit, sans-serif';
      this.ctx.fillStyle = isSelected ? '#00f2fe' : '#f0f4f8';
      this.ctx.fillText(node.name, node.x, node.y + 36);

      // Power Value
      this.ctx.font = '500 11px Space Grotesk, monospace';
      this.ctx.fillStyle = node.powerMW >= 0 ? '#00e676' : '#ff9100';
      const powerStr = node.powerMW >= 0 ? `+${node.powerMW} MW` : `${node.powerMW} MW`;
      this.ctx.fillText(powerStr, node.x, node.y + 52);
    });

    this.animFrameId = requestAnimationFrame(() => this.animate());
  }

  drawBackgroundGrid() {
    const step = 40;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    this.ctx.lineWidth = 1;

    for (let x = 0; x < this.canvas.width; x += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.canvas.height; y += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  updateNodePower(nodeId, newPowerMW) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.powerMW = newPowerMW;
    }
  }
}
