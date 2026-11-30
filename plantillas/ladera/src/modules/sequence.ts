import { SEQUENCE } from "../config";

type SequenceSpec = (typeof SEQUENCE)["desktop"] | (typeof SEQUENCE)["mobile"];

const MAX_PIXEL_RATIO = 2;

export class FrameSequence {
	private readonly images: HTMLImageElement[];
	private readonly ready: boolean[];
	private readonly context: CanvasRenderingContext2D | null;
	private lastDrawn = -1;
	private lastFocus = -1;
	private progress = 0;
	private focusX: number = SEQUENCE.focusX.start;

	constructor(
		private readonly canvas: HTMLCanvasElement,
		private readonly spec: SequenceSpec,
	) {
		this.images = new Array(spec.count);
		this.ready = new Array(spec.count).fill(false);
		this.context = canvas.getContext("2d", { alpha: false });
		this.resize();
	}

	get count(): number {
		return this.spec.count;
	}

	frameUrl(index: number): string {
		return `${this.spec.dir}/${String(index + 1).padStart(3, "0")}.${SEQUENCE.extension}`;
	}

	private load(index: number): Promise<void> {
		return new Promise((resolve) => {
			const image = new Image();
			image.decoding = "async";
			image.onload = () => {
				this.ready[index] = true;
				if (index === this.target()) {
					this.lastDrawn = -1;
					this.draw();
				}
				resolve();
			};
			image.onerror = () => resolve();
			image.src = this.frameUrl(index);
			this.images[index] = image;
		});
	}

	criticalIndexes(): number[] {
		const picks = new Set<number>([0]);
		const step = (this.spec.count - 1) / (SEQUENCE.criticalFrames - 1);
		for (let i = 0; i < SEQUENCE.criticalFrames; i += 1) {
			picks.add(Math.round(i * step));
		}
		return Array.from(picks).sort((a, b) => a - b);
	}

	async loadCritical(onProgress: (share: number) => void): Promise<void> {
		const picks = this.criticalIndexes();
		let done = 0;
		await this.load(0);
		done += 1;
		onProgress(done / picks.length);
		await Promise.all(
			picks.slice(1).map((index) =>
				this.load(index).then(() => {
					done += 1;
					onProgress(done / picks.length);
				}),
			),
		);
		this.lastDrawn = -1;
		this.draw();
	}

	async loadRest(): Promise<void> {
		const queue: number[] = [];
		for (let i = 0; i < this.spec.count; i += 1) {
			if (!this.images[i]) {
				queue.push(i);
			}
		}
		const worker = async (): Promise<void> => {
			let next = queue.shift();
			while (next !== undefined) {
				await this.load(next);
				next = queue.shift();
			}
		};
		await Promise.all(Array.from({ length: SEQUENCE.parallelLoads }, worker));
	}

	resize(): void {
		const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
		const width = Math.round(this.canvas.clientWidth * ratio);
		const height = Math.round(this.canvas.clientHeight * ratio);
		if (width > 0 && height > 0 && (this.canvas.width !== width || this.canvas.height !== height)) {
			this.canvas.width = width;
			this.canvas.height = height;
			this.lastDrawn = -1;
			this.draw();
		}
	}

	private target(): number {
		return Math.round(this.progress * (this.spec.count - 1));
	}

	private nearestReady(index: number): number {
		for (let offset = 0; offset < this.spec.count; offset += 1) {
			const before = index - offset;
			if (before >= 0 && this.ready[before]) {
				return before;
			}
			const after = index + offset;
			if (after < this.spec.count && this.ready[after]) {
				return after;
			}
		}
		return -1;
	}

	render(progress: number): void {
		this.progress = Math.min(1, Math.max(0, progress));
		this.focusX = SEQUENCE.focusX.start + (SEQUENCE.focusX.end - SEQUENCE.focusX.start) * this.progress;
		this.draw();
	}

	private draw(): void {
		const index = this.nearestReady(this.target());
		const context = this.context;
		if (index < 0 || !context) {
			return;
		}
		const focus = Math.round(this.focusX * 1000);
		if (index === this.lastDrawn && focus === this.lastFocus) {
			return;
		}
		const image = this.images[index];
		if (!image) {
			return;
		}
		const cw = this.canvas.width;
		const ch = this.canvas.height;
		const scale = Math.max(cw / this.spec.width, ch / this.spec.height);
		const dw = this.spec.width * scale;
		const dh = this.spec.height * scale;
		const dx = (cw - dw) * this.focusX;
		const dy = (ch - dh) / 2;
		context.drawImage(image, dx, dy, dw, dh);
		this.lastDrawn = index;
		this.lastFocus = focus;
	}
}
