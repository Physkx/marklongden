import { CELL } from '#lib/dither.js';

const ZOOM_WHEEL_K = 0.001625;
const WHEEL_LINE_PX = 16;
const WHEEL_PAGE_PX = 800;
const CLASSIFY_MS = 90;
const DRAG_PX = 8;

export type LifeCell = { col: number; row: number };

export type CameraInputHost = {
	canvas: HTMLCanvasElement;
	cellAt(event: PointerEvent): LifeCell | null;
	hover(event: PointerEvent): void;
	startStroke(cell: LifeCell | null): void;
	endStroke(): void;
	plant(cell: LifeCell): void;
	toggle(cell: LifeCell): void;
	planted(): boolean;
	view(): { scale: number; viewLeft: number; viewTop: number };
	zoomAround(worldX: number, worldY: number, ditherX: number, ditherY: number, nextScale: number): void;
};

export function attachCameraInput(
	host: CameraInputHost,
	signal: AbortSignal
): { busy(): boolean } {
	const { canvas } = host;
	const pointers = new Map<number, { x: number; y: number }>();
	let classifyTimer = 0;
	let classifyX = 0;
	let classifyY = 0;
	let classifyCell: LifeCell | null = null;
	let classifyPointerId = -1;
	let strokeCommitted = false;
	let pinching = false;
	let pinchSession = false;
	let pinchStartDist = 0;
	let pinchStartScale = 1;
	let pinchWorldX = 0;
	let pinchWorldY = 0;
	let pinchDitherX = 0;
	let pinchDitherY = 0;
	let pinchIdA = -1;
	let pinchIdB = -1;

	const toDither = (clientX: number, clientY: number) => {
		const rect = canvas.getBoundingClientRect();
		return { x: (clientX - rect.left) / CELL, y: (clientY - rect.top) / CELL };
	};

	const clearClassify = () => {
		if (classifyTimer) {
			clearTimeout(classifyTimer);
			classifyTimer = 0;
		}
	};

	const commitStroke = () => {
		clearClassify();
		strokeCommitted = true;
		host.startStroke(null);
	};

	const settle = () => {
		host.endStroke();
		strokeCommitted = false;
		classifyCell = null;
		classifyPointerId = -1;
		clearClassify();
	};

	const dropPinch = () => {
		pinching = false;
		pinchStartDist = 0;
		pinchIdA = -1;
		pinchIdB = -1;
	};

	const capturePinchGeometry = () => {
		const a = pointers.get(pinchIdA);
		const b = pointers.get(pinchIdB);
		if (!a || !b) return false;
		const dist = Math.hypot(a.x - b.x, a.y - b.y);
		if (dist <= 0) return false;
		const { scale, viewLeft, viewTop } = host.view();
		const mid = toDither((a.x + b.x) / 2, (a.y + b.y) / 2);
		pinchStartDist = dist;
		pinchStartScale = scale;
		pinchDitherX = mid.x;
		pinchDitherY = mid.y;
		pinchWorldX = viewLeft + mid.x / scale;
		pinchWorldY = viewTop + mid.y / scale;
		return true;
	};

	const beginPinch = (idA: number, idB: number) => {
		clearClassify();
		classifyCell = null;
		pinchSession = true;
		host.endStroke();
		pinchIdA = idA;
		pinchIdB = idB;
		pinching = capturePinchGeometry();
	};

	const rebasePinch = () => {
		const ids = [...pointers.keys()];
		const surviving = ids.includes(pinchIdA) ? pinchIdA : ids.includes(pinchIdB) ? pinchIdB : ids[0];
		const other = ids.find((id) => id !== surviving);
		if (other === undefined) {
			dropPinch();
			return;
		}
		pinchIdA = surviving;
		pinchIdB = other;
		pinching = capturePinchGeometry();
	};

	const onPointerMove = (event: PointerEvent) => {
		if (event.pointerType !== 'mouse' && pointers.has(event.pointerId)) {
			pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		}

		if (pinching && pinchStartDist > 0) {
			const a = pointers.get(pinchIdA);
			const b = pointers.get(pinchIdB);
			if (a && b) {
				const dist = Math.hypot(a.x - b.x, a.y - b.y);
				host.zoomAround(
					pinchWorldX,
					pinchWorldY,
					pinchDitherX,
					pinchDitherY,
					pinchStartScale * (dist / pinchStartDist)
				);
			}
			return;
		}

		if (pinchSession) return;

		if (!strokeCommitted && classifyPointerId === event.pointerId && classifyCell) {
			const dx = event.clientX - classifyX;
			const dy = event.clientY - classifyY;
			if (dx * dx + dy * dy >= DRAG_PX * DRAG_PX) {
				commitStroke();
				host.plant(host.cellAt(event) ?? classifyCell);
			}
			return;
		}

		host.hover(event);
	};

	const onPointerDown = (event: PointerEvent) => {
		canvas.setPointerCapture(event.pointerId);

		if (event.pointerType === 'mouse') {
			strokeCommitted = true;
			host.startStroke(host.cellAt(event));
			return;
		}

		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

		if (strokeCommitted) return;

		if (pinchSession) {
			if (!pinching && pointers.size >= 2) rebasePinch();
			return;
		}

		if (pointers.size >= 2) {
			const ids = [...pointers.keys()];
			beginPinch(ids[0], ids[1]);
			return;
		}

		classifyPointerId = event.pointerId;
		classifyX = event.clientX;
		classifyY = event.clientY;
		classifyCell = host.cellAt(event);
		clearClassify();
		classifyTimer = window.setTimeout(() => {
			if (pinching || pinchSession || strokeCommitted) return;
			commitStroke();
		}, CLASSIFY_MS);
	};

	const release = (event: PointerEvent, commitTap: boolean) => {
		if (event.pointerType === 'mouse') {
			host.endStroke();
			strokeCommitted = false;
			return;
		}

		pointers.delete(event.pointerId);
		if (pinchSession) {
			if (pointers.size === 0) {
				dropPinch();
				pinchSession = false;
				settle();
			} else if (event.pointerId === pinchIdA || event.pointerId === pinchIdB) {
				rebasePinch();
			}
			return;
		}

		const ownsTap = commitTap && classifyPointerId === event.pointerId && !pinching;

		if (ownsTap && !strokeCommitted) {
			clearClassify();
			if (classifyCell) host.toggle(classifyCell);
			classifyCell = null;
			classifyPointerId = -1;
			return;
		}

		if (ownsTap && classifyCell && !host.planted()) host.toggle(classifyCell);

		if (pointers.size === 0) settle();
	};

	const onWheel = (event: WheelEvent) => {
		event.preventDefault();
		let dy = event.deltaY;
		if (event.deltaMode === 1) dy *= WHEEL_LINE_PX;
		else if (event.deltaMode === 2) dy *= WHEEL_PAGE_PX;
		const { scale, viewLeft, viewTop } = host.view();
		const at = toDither(event.clientX, event.clientY);
		host.zoomAround(
			viewLeft + at.x / scale,
			viewTop + at.y / scale,
			at.x,
			at.y,
			scale * Math.exp(-dy * ZOOM_WHEEL_K)
		);
	};

	canvas.addEventListener('pointermove', onPointerMove, { signal });
	canvas.addEventListener('pointerdown', onPointerDown, { signal });
	canvas.addEventListener('pointerup', (event) => release(event, true), { signal });
	canvas.addEventListener('pointercancel', (event) => release(event, false), { signal });
	canvas.addEventListener('lostpointercapture', (event) => release(event, false), { signal });
	canvas.addEventListener('wheel', onWheel, { passive: false, signal });
	signal.addEventListener('abort', clearClassify, { once: true });

	return {
		busy: () => pinching || pinchSession || classifyPointerId >= 0
	};
}
