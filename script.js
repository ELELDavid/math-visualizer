class MathVisualizer {
    constructor() {
        this.tabs = document.querySelectorAll('.tab');
        this.tabContents = document.querySelectorAll('.tab-content');
        this.initTabs();
        this.conceptInfo = {
            derivative: { title: '导数概念', desc: '导数表示函数在某一点的瞬时变化率，也就是曲线在该点的切线斜率。数学定义：f\'(x) = lim(h→0) [f(x+h) - f(x)] / h' },
            integral: { title: '定积分概念', desc: '定积分表示函数曲线与x轴之间的面积（有正负）。数学定义：∫[a,b] f(x)dx = lim(n→∞) Σf(xᵢ)Δx' },
            limit: { title: '极限概念', desc: '极限描述函数在某点附近的趋势。数学定义：lim(x→a) f(x) = L 表示当x无限接近a时，f(x)无限接近L' },
            series: { title: '级数概念', desc: '级数是无穷多项的和。部分和Sₙ = a₁+a₂+...+aₙ，若lim(n→∞) Sₙ存在，则级数收敛' },
            diffEq: { title: '微分方程', desc: '微分方程是包含未知函数及其导数的方程。它描述了变量之间的变化关系，广泛应用于物理、工程等领域' }
        };
        
        this.derivativeVisualizer = new DerivativeVisualizer();
        this.integralVisualizer = new IntegralVisualizer();
        this.limitVisualizer = new LimitVisualizer();
        this.seriesVisualizer = new SeriesVisualizer();
        this.diffEqVisualizer = new DiffEqVisualizer();
    }
    
    initTabs() {
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const targetTab = e.target.dataset.tab;
                this.switchTab(targetTab);
            });
        });
    }
    
    switchTab(tabName) {
        this.tabs.forEach(tab => tab.classList.remove('active'));
        this.tabContents.forEach(content => content.style.display = 'none');
        
        document.querySelector(`.tab[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-content`).style.display = 'block';
        
        document.getElementById('conceptTitle').textContent = this.conceptInfo[tabName].title;
        document.getElementById('conceptDesc').textContent = this.conceptInfo[tabName].desc;
    }
}

class DerivativeVisualizer {
    constructor() {
        this.canvas = document.getElementById('derivativeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        this.scale = 50;
        
        this.currentX = 0;
        this.a = 1;
        this.b = 0;
        this.c = 0;
        this.functionType = 'quadratic';
        this.isAnimating = false;
        this.animationSpeed = 0.5;
        this.animationDirection = 1;
        
        this.showTangent = true;
        this.showDerivative = true;
        this.showPoint = true;
        
        this.animationId = null;
        
        this.initEventListeners();
        this.draw();
    }
    
    initEventListeners() {
        document.getElementById('dFunctionSelector').addEventListener('change', (e) => {
            this.functionType = e.target.value;
            this.resetAnimation();
            this.draw();
        });
        
        document.getElementById('dASlider').addEventListener('input', (e) => {
            this.a = parseFloat(e.target.value);
            document.getElementById('dAValue').textContent = this.a.toFixed(1);
            this.draw();
        });
        
        document.getElementById('dBSlider').addEventListener('input', (e) => {
            this.b = parseFloat(e.target.value);
            document.getElementById('dBValue').textContent = this.b.toFixed(1);
            this.draw();
        });
        
        document.getElementById('dCSlider').addEventListener('input', (e) => {
            this.c = parseFloat(e.target.value);
            document.getElementById('dCValue').textContent = this.c.toFixed(1);
            this.draw();
        });
        
        document.getElementById('dPlayBtn').addEventListener('click', () => this.playAnimation());
        document.getElementById('dPauseBtn').addEventListener('click', () => this.pauseAnimation());
        document.getElementById('dResetBtn').addEventListener('click', () => this.resetAnimation());
        
        document.getElementById('dShowTangent').addEventListener('change', (e) => {
            this.showTangent = e.target.checked;
            this.draw();
        });
        
        document.getElementById('dShowDerivative').addEventListener('change', (e) => {
            this.showDerivative = e.target.checked;
            this.draw();
        });
        
        document.getElementById('dShowPoint').addEventListener('change', (e) => {
            this.showPoint = e.target.checked;
            this.draw();
        });
    }
    
    f(x) {
        const a = this.a, b = this.b, c = this.c;
        switch (this.functionType) {
            case 'quadratic': return a * x * x + b * x + c;
            case 'cubic': return a * x * x * x + b * x * x + c * x;
            case 'sin': return a * Math.sin(x + b) + c;
            case 'cos': return a * Math.cos(x + b) + c;
            case 'exp': return a * Math.exp(b * x) + c;
            case 'log': return x <= 0 ? -100 : a * Math.log(x + b + 1) + c;
            case 'power': return a * Math.pow(x, b) + c;
            case 'tan': return a * Math.tan(x) + c;
            default: return 0;
        }
    }
    
    fPrime(x) {
        const a = this.a, b = this.b;
        switch (this.functionType) {
            case 'quadratic': return 2 * a * x + b;
            case 'cubic': return 3 * a * x * x + 2 * b * x + this.c;
            case 'sin': return a * Math.cos(x + b);
            case 'cos': return -a * Math.sin(x + b);
            case 'exp': return a * b * Math.exp(b * x);
            case 'log': return x <= 0 ? 0 : a / (x + b + 1);
            case 'power': return a * b * Math.pow(x, b - 1);
            case 'tan': return a / (Math.cos(x) * Math.cos(x));
            default: return 0;
        }
    }
    
    screenX(x) { return this.centerX + x * this.scale; }
    screenY(y) { return this.centerY - y * this.scale; }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = -10; x <= 10; x++) {
            const sx = this.screenX(x);
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.height);
            this.ctx.stroke();
        }
        for (let y = -6; y <= 6; y++) {
            const sy = this.screenY(y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();
        }
    }
    
    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.font = '12px Arial';
        for (let x = -10; x <= 10; x++) {
            if (x !== 0) {
                const sx = this.screenX(x);
                this.ctx.fillText(x.toString(), sx - 8, this.centerY + 20);
            }
        }
        for (let y = -6; y <= 6; y++) {
            if (y !== 0) {
                const sy = this.screenY(y);
                this.ctx.fillText(y.toString(), this.centerX + 5, sy + 4);
            }
        }
    }
    
    drawFunction(color, func = (x) => this.f(x)) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        let first = true;
        for (let sx = 0; sx <= this.width; sx++) {
            const x = (sx - this.centerX) / this.scale;
            const y = func(x);
            if (Math.abs(y) < 100) {
                const sy = this.screenY(y);
                if (first) {
                    this.ctx.moveTo(sx, sy);
                    first = false;
                } else {
                    this.ctx.lineTo(sx, sy);
                }
            } else {
                first = true;
            }
        }
        this.ctx.stroke();
    }
    
    drawTangent() {
        if (!this.showTangent) return;
        const x = this.currentX;
        const y = this.f(x);
        const slope = this.fPrime(x);
        const startX = -10, endX = 10;
        const startY = y + slope * (startX - x);
        const endY = y + slope * (endX - x);
        
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.screenX(startX), this.screenY(startY));
        this.ctx.lineTo(this.screenX(endX), this.screenY(endY));
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    drawPoint() {
        if (!this.showPoint) return;
        const x = this.currentX;
        const y = this.f(x);
        const sx = this.screenX(x);
        const sy = this.screenY(y);
        
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        this.ctx.fillStyle = '#7c3aed';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.ctx.setLineDash([5, 3]);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy);
        this.ctx.lineTo(sx, this.centerY);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy);
        this.ctx.lineTo(this.centerX, sy);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    updateInfo() {
        const x = this.currentX;
        const y = this.f(x);
        const d = this.fPrime(x);
        document.getElementById('dCurrentPoint').textContent = `x = ${x.toFixed(2)}`;
        document.getElementById('dFunctionValue').textContent = `f(x) = ${y.toFixed(2)}`;
        document.getElementById('dDerivativeValue').textContent = `f'(x) = ${d.toFixed(2)}`;
        
        const b = y - d * x;
        let eq = 'y = ';
        if (d === 0) eq += '0';
        else if (d === 1) eq += 'x';
        else if (d === -1) eq += '-x';
        else eq += `${d.toFixed(2)}x`;
        
        if (b !== 0) {
            eq += b > 0 ? ` + ${b.toFixed(2)}` : ` - ${Math.abs(b).toFixed(2)}`;
        }
        document.getElementById('dTangentEquation').textContent = eq;
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawGrid();
        this.drawAxes();
        this.drawFunction('#00d4ff');
        if (this.showDerivative) this.drawFunction('#10b981', (x) => this.fPrime(x));
        this.drawTangent();
        this.drawPoint();
        this.updateInfo();
    }
    
    playAnimation() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.animate();
    }
    
    pauseAnimation() {
        this.isAnimating = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resetAnimation() {
        this.pauseAnimation();
        this.currentX = 0;
        this.draw();
    }
    
    animate() {
        if (!this.isAnimating) return;
        this.currentX += this.animationSpeed * 0.1 * this.animationDirection;
        if (this.currentX > 6) this.animationDirection = -1;
        else if (this.currentX < -6) this.animationDirection = 1;
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }
}

class IntegralVisualizer {
    constructor() {
        this.canvas = document.getElementById('integralCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        this.scale = 50;
        
        this.a = 0;
        this.b = 2;
        this.n = 50;
        this.functionType = 'quadratic';
        this.method = 'riemann';
        
        this.showCurve = true;
        this.showArea = true;
        this.showRects = true;
        
        this.initEventListeners();
        this.draw();
    }
    
    initEventListeners() {
        document.getElementById('iFunctionSelector').addEventListener('change', (e) => {
            this.functionType = e.target.value;
            this.draw();
        });
        
        document.getElementById('iLowerSlider').addEventListener('input', (e) => {
            this.a = parseFloat(e.target.value);
            document.getElementById('iLowerValue').textContent = this.a.toFixed(1);
            if (this.a >= this.b) {
                this.b = this.a + 0.1;
                document.getElementById('iUpperSlider').value = this.b;
                document.getElementById('iUpperValue').textContent = this.b.toFixed(1);
            }
            this.draw();
        });
        
        document.getElementById('iUpperSlider').addEventListener('input', (e) => {
            this.b = parseFloat(e.target.value);
            document.getElementById('iUpperValue').textContent = this.b.toFixed(1);
            if (this.b <= this.a) {
                this.a = this.b - 0.1;
                document.getElementById('iLowerSlider').value = this.a;
                document.getElementById('iLowerValue').textContent = this.a.toFixed(1);
            }
            this.draw();
        });
        
        document.getElementById('iMethod').addEventListener('change', (e) => {
            this.method = e.target.value;
            this.draw();
        });
        
        document.getElementById('iNSlider').addEventListener('input', (e) => {
            this.n = parseInt(e.target.value);
            document.getElementById('iNValue').textContent = this.n;
            this.draw();
        });
        
        document.getElementById('iShowCurve').addEventListener('change', (e) => {
            this.showCurve = e.target.checked;
            this.draw();
        });
        
        document.getElementById('iShowArea').addEventListener('change', (e) => {
            this.showArea = e.target.checked;
            this.draw();
        });
        
        document.getElementById('iShowRects').addEventListener('change', (e) => {
            this.showRects = e.target.checked;
            this.draw();
        });
    }
    
    f(x) {
        switch (this.functionType) {
            case 'quadratic': return x * x;
            case 'cubic': return x * x * x;
            case 'sin': return Math.sin(x);
            case 'cos': return Math.cos(x);
            case 'exp': return Math.exp(x);
            case 'linear': return x;
            default: return 0;
        }
    }
    
    exactIntegral() {
        switch (this.functionType) {
            case 'quadratic': return (this.b**3 - this.a**3) / 3;
            case 'cubic': return (this.b**4 - this.a**4) / 4;
            case 'sin': return -Math.cos(this.b) + Math.cos(this.a);
            case 'cos': return Math.sin(this.b) - Math.sin(this.a);
            case 'exp': return Math.exp(this.b) - Math.exp(this.a);
            case 'linear': return (this.b**2 - this.a**2) / 2;
            default: return 0;
        }
    }
    
    riemannSum() {
        const dx = (this.b - this.a) / this.n;
        let sum = 0;
        for (let i = 0; i < this.n; i++) {
            const x = this.a + (i + 0.5) * dx;
            sum += this.f(x) * dx;
        }
        return sum;
    }
    
    trapezoidal() {
        const dx = (this.b - this.a) / this.n;
        let sum = 0.5 * (this.f(this.a) + this.f(this.b));
        for (let i = 1; i < this.n; i++) {
            sum += this.f(this.a + i * dx);
        }
        return sum * dx;
    }
    
    simpson() {
        const dx = (this.b - this.a) / this.n;
        let sum = this.f(this.a) + this.f(this.b);
        for (let i = 1; i < this.n; i++) {
            sum += (i % 2 === 0 ? 2 : 4) * this.f(this.a + i * dx);
        }
        return sum * dx / 3;
    }
    
    screenX(x) { return this.centerX + x * this.scale; }
    screenY(y) { return this.centerY - y * this.scale; }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = -10; x <= 10; x++) {
            const sx = this.screenX(x);
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.height);
            this.ctx.stroke();
        }
        for (let y = -6; y <= 6; y++) {
            const sy = this.screenY(y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();
        }
    }
    
    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.font = '12px Arial';
        for (let x = -10; x <= 10; x++) {
            if (x !== 0) {
                const sx = this.screenX(x);
                this.ctx.fillText(x.toString(), sx - 8, this.centerY + 20);
            }
        }
        for (let y = -6; y <= 6; y++) {
            if (y !== 0) {
                const sy = this.screenY(y);
                this.ctx.fillText(y.toString(), this.centerX + 5, sy + 4);
            }
        }
    }
    
    drawFunction() {
        if (!this.showCurve) return;
        this.ctx.strokeStyle = '#00d4ff';
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        let first = true;
        for (let sx = 0; sx <= this.width; sx++) {
            const x = (sx - this.centerX) / this.scale;
            const y = this.f(x);
            if (Math.abs(y) < 100) {
                const sy = this.screenY(y);
                if (first) {
                    this.ctx.moveTo(sx, sy);
                    first = false;
                } else {
                    this.ctx.lineTo(sx, sy);
                }
            } else {
                first = true;
            }
        }
        this.ctx.stroke();
    }
    
    drawArea() {
        if (!this.showArea) return;
        
        const sx1 = this.screenX(this.a);
        const sx2 = this.screenX(this.b);
        const dx = (this.b - this.a) / 200;
        
        this.ctx.beginPath();
        this.ctx.moveTo(sx1, this.centerY);
        
        for (let x = this.a; x <= this.b; x += dx) {
            const sx = this.screenX(x);
            const sy = this.screenY(this.f(x));
            this.ctx.lineTo(sx, sy);
        }
        
        this.ctx.lineTo(sx2, this.centerY);
        this.ctx.closePath();
        
        const gradient = this.ctx.createLinearGradient(sx1, this.centerY, sx2, this.centerY);
        gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0.3)');
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#00d4ff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawRects() {
        if (!this.showRects) return;
        
        const dx = (this.b - this.a) / this.n;
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < this.n; i++) {
            const x = this.a + i * dx;
            const sx = this.screenX(x);
            const sxNext = this.screenX(x + dx);
            
            let y;
            if (this.method === 'riemann') {
                y = this.f(x + dx / 2);
            } else if (this.method === 'trapezoidal') {
                y = (this.f(x) + this.f(x + dx)) / 2;
            } else {
                y = this.f(x + dx / 2);
            }
            
            const sy = this.screenY(y);
            const baseY = this.centerY;
            
            this.ctx.beginPath();
            this.ctx.moveTo(sx, baseY);
            this.ctx.lineTo(sx, sy);
            this.ctx.lineTo(sxNext, sy);
            this.ctx.lineTo(sxNext, baseY);
            this.ctx.closePath();
            this.ctx.stroke();
        }
    }
    
    updateInfo() {
        const approx = this.method === 'riemann' ? this.riemannSum() : 
                       this.method === 'trapezoidal' ? this.trapezoidal() : this.simpson();
        const exact = this.exactIntegral();
        const error = Math.abs((approx - exact) / exact * 100);
        
        document.getElementById('iInterval').textContent = `[${this.a.toFixed(2)}, ${this.b.toFixed(2)}]`;
        document.getElementById('iValue').textContent = approx.toFixed(6);
        document.getElementById('iExact').textContent = exact.toFixed(6);
        document.getElementById('iError').textContent = `${error.toFixed(4)}%`;
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawGrid();
        this.drawAxes();
        this.drawArea();
        this.drawRects();
        this.drawFunction();
        this.updateInfo();
    }
}

class LimitVisualizer {
    constructor() {
        this.canvas = document.getElementById('limitCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        this.scale = 50;
        
        this.currentX = 1;
        this.targetX = 0;
        this.limitType = 'sinx_over_x';
        this.isAnimating = false;
        
        this.showLimit = true;
        this.showPoint = true;
        this.showZoom = true;
        
        this.animationId = null;
        
        this.initEventListeners();
        this.draw();
    }
    
    initEventListeners() {
        document.getElementById('lType').addEventListener('change', (e) => {
            this.limitType = e.target.value;
            this.reset();
        });
        
        document.getElementById('lXSlider').addEventListener('input', (e) => {
            this.currentX = parseFloat(e.target.value);
            document.getElementById('lCurrentX').textContent = this.currentX.toFixed(2);
            this.draw();
        });
        
        document.getElementById('lAnimateBtn').addEventListener('click', () => this.animate());
        document.getElementById('lResetBtn').addEventListener('click', () => this.reset());
        
        document.getElementById('lShowLimit').addEventListener('change', (e) => {
            this.showLimit = e.target.checked;
            this.draw();
        });
        
        document.getElementById('lShowPoint').addEventListener('change', (e) => {
            this.showPoint = e.target.checked;
            this.draw();
        });
        
        document.getElementById('lShowZoom').addEventListener('change', (e) => {
            this.showZoom = e.target.checked;
            this.draw();
        });
    }
    
    f(x) {
        switch (this.limitType) {
            case 'sinx_over_x': return x === 0 ? 1 : Math.sin(x) / x;
            case '1_over_x': return x === 0 ? (x > 0 ? Infinity : -Infinity) : 1 / x;
            case 'exp_minus_1': return x === 0 ? 1 : (Math.exp(x) - 1) / x;
            case 'ln_x': return x <= 0 ? -Infinity : Math.log(x);
            case 'tanx_over_x': return x === 0 ? 1 : Math.tan(x) / x;
            case 'sqrt_diff': return x === 0 ? 0.5 : (Math.sqrt(x + 1) - 1) / x;
            case 'sinx_sinx': return x === 0 ? 1 : Math.sin(Math.sin(x)) / x;
            default: return 0;
        }
    }
    
    getLimit() {
        switch (this.limitType) {
            case 'sinx_over_x': return 1;
            case '1_over_x': return null;
            case 'exp_minus_1': return 1;
            case 'ln_x': return -Infinity;
            case 'tanx_over_x': return 1;
            case 'sqrt_diff': return 0.5;
            case 'sinx_sinx': return 1;
            default: return 0;
        }
    }
    
    screenX(x) { return this.centerX + x * this.scale; }
    screenY(y) { return this.centerY - y * this.scale; }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = -10; x <= 10; x++) {
            const sx = this.screenX(x);
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.height);
            this.ctx.stroke();
        }
        for (let y = -6; y <= 6; y++) {
            const sy = this.screenY(y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();
        }
    }
    
    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.font = '12px Arial';
        for (let x = -10; x <= 10; x++) {
            if (x !== 0) {
                const sx = this.screenX(x);
                this.ctx.fillText(x.toString(), sx - 8, this.centerY + 20);
            }
        }
        for (let y = -6; y <= 6; y++) {
            if (y !== 0) {
                const sy = this.screenY(y);
                this.ctx.fillText(y.toString(), this.centerX + 5, sy + 4);
            }
        }
    }
    
    drawFunction() {
        this.ctx.strokeStyle = '#00d4ff';
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        let first = true;
        
        for (let sx = 0; sx <= this.width; sx++) {
            const x = (sx - this.centerX) / this.scale;
            const y = this.f(x);
            
            if (Math.abs(y) < 50) {
                const sy = this.screenY(y);
                if (first) {
                    this.ctx.moveTo(sx, sy);
                    first = false;
                } else {
                    this.ctx.lineTo(sx, sy);
                }
            } else {
                first = true;
            }
        }
        this.ctx.stroke();
    }
    
    drawLimitLine() {
        if (!this.showLimit) return;
        const limit = this.getLimit();
        if (limit === null || !isFinite(limit)) return;
        
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 5]);
        this.ctx.beginPath();
        const sy = this.screenY(limit);
        this.ctx.moveTo(0, sy);
        this.ctx.lineTo(this.width, sy);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.fillStyle = '#f59e0b';
        this.ctx.font = '14px Arial';
        this.ctx.fillText(`L = ${limit}`, 10, sy - 10);
    }
    
    drawPoint() {
        if (!this.showPoint) return;
        const x = this.currentX;
        const y = this.f(x);
        
        if (Math.abs(y) >= 50) return;
        
        const sx = this.screenX(x);
        const sy = this.screenY(y);
        
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        this.ctx.fillStyle = '#7c3aed';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawZoomBox() {
        if (!this.showZoom) return;
        
        const zoomScale = 3;
        const zoomWidth = 150;
        const zoomHeight = 100;
        const zoomX = this.width - zoomWidth - 20;
        const zoomY = this.height - zoomHeight - 20;
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(zoomX, zoomY, zoomWidth, zoomHeight);
        
        const regionX = this.targetX;
        const regionWidth = 0.5;
        const regionHeight = 0.5;
        
        this.ctx.fillStyle = 'rgba(0, 212, 255, 0.2)';
        const sx = this.screenX(regionX - regionWidth / 2);
        const sy = this.screenY(regionHeight / 2);
        const sw = regionWidth * this.scale;
        const sh = regionHeight * this.scale;
        this.ctx.fillRect(sx, sy - sh, sw, sh);
        
        this.ctx.fillStyle = '#00d4ff';
        this.ctx.font = '10px Arial';
        this.ctx.fillText(`放大区域`, zoomX + 5, zoomY + 15);
        
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.rect(zoomX + 5, zoomY + 20, zoomWidth - 10, zoomHeight - 30);
        this.ctx.clip();
        
        const zoomCenterX = zoomX + zoomWidth / 2;
        const zoomCenterY = zoomY + zoomHeight / 2;
        
        for (let sx = zoomX + 5; sx < zoomX + zoomWidth - 5; sx++) {
            const x = regionX + (sx - zoomCenterX) / (this.scale * zoomScale);
            const y = this.f(x);
            if (Math.abs(y) < 10) {
                const sy = zoomCenterY - y * this.scale * zoomScale;
                this.ctx.fillStyle = '#00d4ff';
                this.ctx.fillRect(sx, sy, 1, 1);
            }
        }
        
        const limit = this.getLimit();
        if (limit !== null && isFinite(limit)) {
            this.ctx.strokeStyle = '#f59e0b';
            this.ctx.lineWidth = 1;
            this.ctx.setLineDash([5, 3]);
            const limitY = zoomCenterY - limit * this.scale * zoomScale;
            this.ctx.beginPath();
            this.ctx.moveTo(zoomX + 5, limitY);
            this.ctx.lineTo(zoomX + zoomWidth - 5, limitY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        this.ctx.restore();
    }
    
    updateInfo() {
        const limit = this.getLimit();
        const y = this.f(this.currentX);
        const leftX = this.currentX > 0 ? this.currentX * 0.99 : this.currentX * 1.01;
        const rightX = this.currentX > 0 ? this.currentX * 1.01 : this.currentX * 0.99;
        const leftLimit = Math.abs(leftX) > 0.0001 ? this.f(leftX) : 'N/A';
        const rightLimit = Math.abs(rightX) > 0.0001 ? this.f(rightX) : 'N/A';
        
        document.getElementById('lXValue').textContent = `x → ${this.targetX}`;
        document.getElementById('lLimit').textContent = limit !== null ? `L = ${limit}` : '不存在';
        document.getElementById('lLeftLimit').textContent = `L⁻ = ${typeof leftLimit === 'number' ? leftLimit.toFixed(4) : leftLimit}`;
        document.getElementById('lRightLimit').textContent = `L⁺ = ${typeof rightLimit === 'number' ? rightLimit.toFixed(4) : rightLimit}`;
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawGrid();
        this.drawAxes();
        this.drawFunction();
        this.drawLimitLine();
        this.drawPoint();
        this.drawZoomBox();
        this.updateInfo();
    }
    
    animate() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.currentX = 2;
        
        const step = () => {
            if (!this.isAnimating) return;
            
            this.currentX *= 0.95;
            document.getElementById('lXSlider').value = this.currentX;
            document.getElementById('lCurrentX').textContent = this.currentX.toFixed(4);
            
            if (Math.abs(this.currentX) > 0.0001) {
                this.draw();
                requestAnimationFrame(step);
            } else {
                this.isAnimating = false;
            }
        };
        step();
    }
    
    reset() {
        this.isAnimating = false;
        this.currentX = 1;
        document.getElementById('lXSlider').value = 1;
        document.getElementById('lCurrentX').textContent = '1.00';
        this.draw();
    }
}

class SeriesVisualizer {
    constructor() {
        this.canvas = document.getElementById('seriesCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        this.scale = 50;
        
        this.n = 10;
        this.x = 1;
        this.seriesType = 'geometric';
        this.isAnimating = false;
        this.currentN = 0;
        
        this.animationId = null;
        
        this.initEventListeners();
        this.draw();
    }
    
    initEventListeners() {
        document.getElementById('sType').addEventListener('change', (e) => {
            this.seriesType = e.target.value;
            this.n = 10;
            document.getElementById('sNSlider').value = 10;
            document.getElementById('sNDisplay').textContent = '10';
            this.draw();
        });
        
        document.getElementById('sNSlider').addEventListener('input', (e) => {
            this.n = parseInt(e.target.value);
            document.getElementById('sNDisplay').textContent = this.n;
            this.draw();
        });
        
        document.getElementById('sXSlider').addEventListener('input', (e) => {
            this.x = parseFloat(e.target.value);
            document.getElementById('sXValue').textContent = this.x.toFixed(1);
            this.draw();
        });
        
        document.getElementById('sPlayBtn').addEventListener('click', () => this.animate());
        document.getElementById('sResetBtn').addEventListener('click', () => this.reset());
    }
    
    term(k) {
        switch (this.seriesType) {
            case 'geometric': return Math.pow(0.5, k);
            case 'harmonic': return 1 / k;
            case 'p_series': return 1 / (k * k);
            case 'alternating': return Math.pow(-1, k + 1) / k;
            case 'exp': return Math.pow(this.x, k) / this.factorial(k);
            case 'sin': return Math.pow(-1, k) * Math.pow(this.x, 2 * k + 1) / this.factorial(2 * k + 1);
            case 'cos': return Math.pow(-1, k) * Math.pow(this.x, 2 * k) / this.factorial(2 * k);
            default: return 0;
        }
    }
    
    factorial(n) {
        let result = 1;
        for (let i = 2; i <= n; i++) result *= i;
        return result;
    }
    
    partialSum(n) {
        let sum = 0;
        for (let k = 1; k <= n; k++) {
            sum += this.term(k);
        }
        return sum;
    }
    
    getLimit() {
        switch (this.seriesType) {
            case 'geometric': return 1;
            case 'harmonic': return Infinity;
            case 'p_series': return Math.PI * Math.PI / 6;
            case 'alternating': return Math.log(2);
            case 'exp': return Math.exp(this.x);
            case 'sin': return Math.sin(this.x);
            case 'cos': return Math.cos(this.x);
            default: return 0;
        }
    }
    
    screenX(x) { return this.centerX + x * this.scale; }
    screenY(y) { return this.centerY - y * this.scale; }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = -10; x <= 10; x++) {
            const sx = this.screenX(x);
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.height);
            this.ctx.stroke();
        }
        for (let y = -6; y <= 6; y++) {
            const sy = this.screenY(y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();
        }
    }
    
    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.font = '12px Arial';
        for (let x = -10; x <= 10; x++) {
            if (x !== 0) {
                const sx = this.screenX(x);
                this.ctx.fillText(x.toString(), sx - 8, this.centerY + 20);
            }
        }
        for (let y = -6; y <= 6; y++) {
            if (y !== 0) {
                const sy = this.screenY(y);
                this.ctx.fillText(y.toString(), this.centerX + 5, sy + 4);
            }
        }
    }
    
    drawBars() {
        const maxN = Math.min(this.n, 30);
        const barWidth = (this.width - 100) / maxN;
        
        for (let k = 1; k <= maxN; k++) {
            const term = this.term(k);
            const sx = 50 + (k - 1) * barWidth;
            const sy = this.screenY(term);
            const height = Math.abs(term) * this.scale;
            
            this.ctx.fillStyle = term >= 0 ? '#00d4ff' : '#ef4444';
            if (term >= 0) {
                this.ctx.fillRect(sx, sy, barWidth - 2, this.centerY - sy);
            } else {
                this.ctx.fillRect(sx, this.centerY, barWidth - 2, sy - this.centerY);
            }
            
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(sx, Math.min(sy, this.centerY), barWidth - 2, Math.abs(height));
        }
    }
    
    drawPartialSums() {
        const maxN = Math.min(this.n, 30);
        const stepX = (this.width - 100) / maxN;
        
        this.ctx.strokeStyle = '#7c3aed';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        let prevSum = 0;
        for (let k = 1; k <= maxN; k++) {
            prevSum += this.term(k);
            const sx = 50 + (k - 1) * stepX;
            const sy = this.screenY(prevSum);
            
            if (k === 1) {
                this.ctx.moveTo(sx, sy);
            } else {
                this.ctx.lineTo(sx, sy);
            }
        }
        this.ctx.stroke();
        
        for (let k = 1; k <= maxN; k++) {
            const sum = this.partialSum(k);
            const sx = 50 + (k - 1) * stepX;
            const sy = this.screenY(sum);
            
            this.ctx.beginPath();
            this.ctx.arc(sx, sy, 5, 0, Math.PI * 2);
            this.ctx.fillStyle = '#7c3aed';
            this.ctx.fill();
        }
    }
    
    drawLimitLine() {
        const limit = this.getLimit();
        if (!isFinite(limit)) return;
        
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 5]);
        const sy = this.screenY(limit);
        this.ctx.beginPath();
        this.ctx.moveTo(0, sy);
        this.ctx.lineTo(this.width, sy);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.fillStyle = '#f59e0b';
        this.ctx.font = '14px Arial';
        this.ctx.fillText(`S = ${limit.toFixed(4)}`, 10, sy - 10);
    }
    
    updateInfo() {
        const sum = this.partialSum(this.n);
        const limit = this.getLimit();
        const remainder = isFinite(limit) ? Math.abs(limit - sum) : '∞';
        
        document.getElementById('sNValue').textContent = `n = ${this.n}`;
        document.getElementById('sSum').textContent = `Sₙ = ${sum.toFixed(6)}`;
        document.getElementById('sLimit').textContent = isFinite(limit) ? `S = ${limit.toFixed(6)}` : '发散';
        document.getElementById('sError').textContent = typeof remainder === 'number' ? `Rₙ = ${remainder.toFixed(6)}` : '∞';
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawGrid();
        this.drawAxes();
        this.drawLimitLine();
        this.drawBars();
        this.drawPartialSums();
        this.updateInfo();
    }
    
    animate() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.currentN = 0;
        
        const step = () => {
            if (!this.isAnimating) return;
            
            this.currentN++;
            if (this.currentN <= this.n) {
                this.n = this.currentN;
                document.getElementById('sNSlider').value = this.n;
                document.getElementById('sNDisplay').textContent = this.n.toString();
                this.draw();
                requestAnimationFrame(step);
            } else {
                this.isAnimating = false;
            }
        };
        step();
    }
    
    reset() {
        this.isAnimating = false;
        this.n = 10;
        document.getElementById('sNSlider').value = 10;
        document.getElementById('sNDisplay').textContent = '10';
        this.draw();
    }
}

class DiffEqVisualizer {
    constructor() {
        this.canvas = document.getElementById('diffEqCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 500;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        this.scale = 50;
        
        this.y0 = 1;
        this.h = 0.1;
        this.method = 'euler';
        this.eqType = 'dy_eq_y';
        
        this.showExact = true;
        this.showApprox = true;
        this.showField = true;
        
        this.initEventListeners();
        this.draw();
    }
    
    initEventListeners() {
        document.getElementById('deType').addEventListener('change', (e) => {
            this.eqType = e.target.value;
            this.draw();
        });
        
        document.getElementById('deY0Slider').addEventListener('input', (e) => {
            this.y0 = parseFloat(e.target.value);
            document.getElementById('deY0Value').textContent = this.y0.toFixed(1);
            this.draw();
        });
        
        document.getElementById('deMethod').addEventListener('change', (e) => {
            this.method = e.target.value;
            this.draw();
        });
        
        document.getElementById('deStepSlider').addEventListener('input', (e) => {
            this.h = parseFloat(e.target.value);
            document.getElementById('deStepValue').textContent = this.h.toFixed(2);
            this.draw();
        });
        
        document.getElementById('deShowExact').addEventListener('change', (e) => {
            this.showExact = e.target.checked;
            this.draw();
        });
        
        document.getElementById('deShowApprox').addEventListener('change', (e) => {
            this.showApprox = e.target.checked;
            this.draw();
        });
        
        document.getElementById('deShowField').addEventListener('change', (e) => {
            this.showField = e.target.checked;
            this.draw();
        });
    }
    
    f(x, y) {
        switch (this.eqType) {
            case 'dy_eq_y': return y;
            case 'dy_eq_xy': return x * y;
            case 'dy_eq_y2': return y * y;
            case 'dy_eq_sin_y': return Math.sin(y);
            case 'dy_eq_x_minus_y': return x - y;
            case 'logistic': return y * (1 - y);
            default: return 0;
        }
    }
    
    exactSolution(x) {
        switch (this.eqType) {
            case 'dy_eq_y': return this.y0 * Math.exp(x);
            case 'dy_eq_xy': return this.y0 * Math.exp(0.5 * x * x);
            case 'dy_eq_y2': 
                if (this.y0 === 0) return 0;
                return 1 / (1 / this.y0 - x);
            case 'dy_eq_sin_y': return 2 * Math.atan(Math.exp(x) * Math.tan(this.y0 / 2));
            case 'dy_eq_x_minus_y': return (this.y0 + 1) * Math.exp(-x) + x - 1;
            case 'logistic':
                if (this.y0 === 0 || this.y0 === 1) return this.y0;
                return 1 / (1 + (1 / this.y0 - 1) * Math.exp(-x));
            default: return 0;
        }
    }
    
    euler() {
        const points = [];
        let x = 0;
        let y = this.y0;
        points.push({ x, y });
        
        for (let i = 0; i < 100; i++) {
            y += this.h * this.f(x, y);
            x += this.h;
            if (Math.abs(y) > 100) break;
            points.push({ x, y });
        }
        return points;
    }
    
    improvedEuler() {
        const points = [];
        let x = 0;
        let y = this.y0;
        points.push({ x, y });
        
        for (let i = 0; i < 100; i++) {
            const k1 = this.f(x, y);
            const k2 = this.f(x + this.h, y + this.h * k1);
            y += this.h * (k1 + k2) / 2;
            x += this.h;
            if (Math.abs(y) > 100) break;
            points.push({ x, y });
        }
        return points;
    }
    
    rungeKutta() {
        const points = [];
        let x = 0;
        let y = this.y0;
        points.push({ x, y });
        
        for (let i = 0; i < 100; i++) {
            const k1 = this.f(x, y);
            const k2 = this.f(x + this.h / 2, y + this.h * k1 / 2);
            const k3 = this.f(x + this.h / 2, y + this.h * k2 / 2);
            const k4 = this.f(x + this.h, y + this.h * k3);
            y += this.h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
            x += this.h;
            if (Math.abs(y) > 100) break;
            points.push({ x, y });
        }
        return points;
    }
    
    screenX(x) { return this.centerX + x * this.scale; }
    screenY(y) { return this.centerY - y * this.scale; }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = -10; x <= 10; x++) {
            const sx = this.screenX(x);
            this.ctx.beginPath();
            this.ctx.moveTo(sx, 0);
            this.ctx.lineTo(sx, this.height);
            this.ctx.stroke();
        }
        for (let y = -6; y <= 6; y++) {
            const sy = this.screenY(y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, sy);
            this.ctx.lineTo(this.width, sy);
            this.ctx.stroke();
        }
    }
    
    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.font = '12px Arial';
        for (let x = -10; x <= 10; x++) {
            if (x !== 0) {
                const sx = this.screenX(x);
                this.ctx.fillText(x.toString(), sx - 8, this.centerY + 20);
            }
        }
        for (let y = -6; y <= 6; y++) {
            if (y !== 0) {
                const sy = this.screenY(y);
                this.ctx.fillText(y.toString(), this.centerX + 5, sy + 4);
            }
        }
    }
    
    drawDirectionField() {
        if (!this.showField) return;
        
        const step = 20;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        
        for (let sx = 0; sx < this.width; sx += step) {
            for (let sy = 0; sy < this.height; sy += step) {
                const x = (sx - this.centerX) / this.scale;
                const y = (this.centerY - sy) / this.scale;
                
                if (Math.abs(x) > 10 || Math.abs(y) > 6) continue;
                
                const slope = this.f(x, y);
                if (Math.abs(slope) > 10) continue;
                
                const len = 10;
                const angle = Math.atan(slope);
                const dx = len * Math.cos(angle);
                const dy = len * Math.sin(angle);
                
                this.ctx.beginPath();
                this.ctx.moveTo(sx - dx, sy + dy);
                this.ctx.lineTo(sx + dx, sy - dy);
                this.ctx.stroke();
            }
        }
    }
    
    drawExactSolution() {
        if (!this.showExact) return;
        
        this.ctx.strokeStyle = '#00d4ff';
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        let first = true;
        
        for (let sx = 0; sx <= this.width; sx++) {
            const x = (sx - this.centerX) / this.scale;
            const y = this.exactSolution(x);
            
            if (Math.abs(y) < 50) {
                const sy = this.screenY(y);
                if (first) {
                    this.ctx.moveTo(sx, sy);
                    first = false;
                } else {
                    this.ctx.lineTo(sx, sy);
                }
            } else {
                first = true;
            }
        }
        this.ctx.stroke();
    }
    
    drawApproximateSolution() {
        if (!this.showApprox) return;
        
        const points = this.method === 'euler' ? this.euler() : 
                      this.method === 'improved_euler' ? this.improvedEuler() : this.rungeKutta();
        
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        
        for (let i = 0; i < points.length; i++) {
            const sx = this.screenX(points[i].x);
            const sy = this.screenY(points[i].y);
            
            if (i === 0) {
                this.ctx.moveTo(sx, sy);
            } else {
                this.ctx.lineTo(sx, sy);
            }
        }
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        for (const point of points) {
            const sx = this.screenX(point.x);
            const sy = this.screenY(point.y);
            
            this.ctx.beginPath();
            this.ctx.arc(sx, sy, 5, 0, Math.PI * 2);
            this.ctx.fillStyle = '#f59e0b';
            this.ctx.fill();
        }
    }
    
    updateInfo() {
        const eqNames = {
            'dy_eq_y': 'dy/dx = y',
            'dy_eq_xy': 'dy/dx = x·y',
            'dy_eq_y2': 'dy/dx = y²',
            'dy_eq_sin_y': 'dy/dx = sin(y)',
            'dy_eq_x_minus_y': 'dy/dx = x - y',
            'logistic': 'dy/dx = y(1-y)'
        };
        
        const methodNames = {
            'euler': '欧拉法',
            'improved_euler': '改进欧拉法',
            'runge_kutta': '龙格-库塔法'
        };
        
        document.getElementById('deEquation').textContent = eqNames[this.eqType];
        document.getElementById('deIC').textContent = `y(0) = ${this.y0}`;
        document.getElementById('deMethod').textContent = methodNames[this.method];
        document.getElementById('deStep').textContent = `h = ${this.h}`;
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawGrid();
        this.drawAxes();
        this.drawDirectionField();
        this.drawExactSolution();
        this.drawApproximateSolution();
        this.updateInfo();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MathVisualizer();
});