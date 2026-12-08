export type PowerPreference = 'high-performance' | 'low-power';

export type DeviceLease = {
	device: GPUDevice | null;
	release: () => void;
};

type CompatibilityAdapterOptions = GPURequestAdapterOptions & { featureLevel: 'compatibility' };

type SharedDevice = {
	request: Promise<GPUDevice | null>;
	holders: number;
};

const shared = new Map<PowerPreference, SharedDevice>();

function supportedFeatures(adapter: GPUAdapter): GPUFeatureName[] {
	const isSupported = (name: string): name is GPUFeatureName => adapter.features.has(name);
	return [...adapter.features].filter(isSupported);
}

async function requestDevice(powerPreference: PowerPreference): Promise<GPUDevice | null> {
	if (!navigator.gpu) return null;
	const adapterOptions: CompatibilityAdapterOptions = { powerPreference, featureLevel: 'compatibility' };
	try {
		const adapter = await navigator.gpu.requestAdapter(adapterOptions);
		if (!adapter) return null;
		return await adapter.requestDevice({ requiredFeatures: supportedFeatures(adapter) });
	} catch {
		return null;
	}
}

function sharedDevice(powerPreference: PowerPreference): SharedDevice {
	const existing = shared.get(powerPreference);
	if (existing) return existing;
	const entry: SharedDevice = { request: requestDevice(powerPreference), holders: 0 };
	shared.set(powerPreference, entry);
	void entry.request.then((device) =>
		device?.lost.then(() => {
			if (shared.get(powerPreference) === entry) shared.delete(powerPreference);
		})
	);
	return entry;
}

export async function acquireDevice(powerPreference: PowerPreference): Promise<DeviceLease> {
	const entry = sharedDevice(powerPreference);
	entry.holders++;
	let released = false;
	const release = () => {
		if (released) return;
		released = true;
		entry.holders--;
		if (entry.holders > 0) return;
		if (shared.get(powerPreference) === entry) shared.delete(powerPreference);
		void entry.request.then((device) => device?.destroy());
	};
	return { device: await entry.request, release };
}
