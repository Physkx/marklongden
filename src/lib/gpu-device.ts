export type PowerPreference = 'high-performance' | 'low-power';

export type DeviceLease = {
	device: GPUDevice | null;
	lost: AbortSignal;
	release: () => void;
};

type CompatibilityAdapterOptions = GPURequestAdapterOptions & { featureLevel: 'compatibility' };

type SharedDevice = {
	request: Promise<GPUDevice | null>;
	loss: AbortController;
	holders: number;
};

const shared = new Map<PowerPreference, SharedDevice>();

export async function validateGpu<T>(device: GPUDevice, build: () => T | Promise<T>): Promise<T> {
	device.pushErrorScope('out-of-memory');
	device.pushErrorScope('validation');
	const pending = new Promise<T>((resolve) => resolve(build()));
	const [result, validation, allocation] = await Promise.all([
		pending,
		device.popErrorScope(),
		device.popErrorScope()
	]);
	const failure = validation ?? allocation;
	if (failure) throw new Error(failure.message);
	return result;
}

async function requestDevice(powerPreference: PowerPreference): Promise<GPUDevice | null> {
	if (!navigator.gpu) return null;
	const adapterOptions: CompatibilityAdapterOptions = { powerPreference, featureLevel: 'compatibility' };
	try {
		const adapter = await navigator.gpu.requestAdapter(adapterOptions);
		if (!adapter || adapter.info?.isFallbackAdapter) return null;
		const core = 'core-features-and-limits';
		return await adapter.requestDevice({ requiredFeatures: adapter.features.has(core) ? [core] : [] });
	} catch {
		return null;
	}
}

function sharedDevice(powerPreference: PowerPreference): SharedDevice {
	const existing = shared.get(powerPreference);
	if (existing) return existing;
	const entry: SharedDevice = { request: requestDevice(powerPreference), loss: new AbortController(), holders: 0 };
	shared.set(powerPreference, entry);
	void entry.request.then((device) => {
		if (!device) return;
		const invalidate = () => {
			if (shared.get(powerPreference) === entry) shared.delete(powerPreference);
			entry.loss.abort();
		};
		device.addEventListener('uncapturederror', invalidate, { once: true, signal: entry.loss.signal });
		void device.lost.then(invalidate);
	});
	return entry;
}

export async function acquireDevice(powerPreference: PowerPreference): Promise<DeviceLease> {
	const entry = sharedDevice(powerPreference);
	entry.holders++;
	const loss = new AbortController();
	const invalidate = () => loss.abort();
	entry.loss.signal.addEventListener('abort', invalidate, { once: true });
	let released = false;
	const release = () => {
		if (released) return;
		released = true;
		entry.loss.signal.removeEventListener('abort', invalidate);
		entry.holders--;
		if (entry.holders > 0) return;
		if (shared.get(powerPreference) === entry) shared.delete(powerPreference);
		void entry.request.then((device) => device?.destroy());
	};
	return { device: await entry.request, lost: loss.signal, release };
}
