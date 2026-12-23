export interface FlowFrameInput {
	width: number;
	height: number;
	timeMs: number;
	dtMs: number;
	mouseX: number;
	mouseY: number;
	prevMouseX: number;
	prevMouseY: number;
}

export type FlowTarget = {
	device: GPUDevice;
	encoder: GPUCommandEncoder;
	view: GPUTextureView;
};

export type FlowBacking = {
	canvas: HTMLCanvasElement;
	redraw?: (target?: FlowTarget) => void;
};

export interface FlowRenderer {
	resize: (width: number, height: number) => void;
	render: (frame: FlowFrameInput) => void;
	dispose: () => void;
}
