import { describe, expect, it, vi } from 'vitest';
import { applyUpdate, watchForUpdates } from './serviceWorker';

/** Minimal stand-ins for the browser's service-worker objects. */
class FakeWorker extends EventTarget {
  state: ServiceWorkerState = 'installing';
  postMessage = vi.fn();
  install() {
    this.state = 'installed';
    this.dispatchEvent(new Event('statechange'));
  }
}

class FakeRegistration extends EventTarget {
  waiting: FakeWorker | null = null;
  installing: FakeWorker | null = null;
  startUpdate(worker: FakeWorker) {
    this.installing = worker;
    this.dispatchEvent(new Event('updatefound'));
  }
}

class FakeContainer extends EventTarget {
  constructor(public controller: unknown) {
    super();
  }
}

describe('watchForUpdates', () => {
  it('offers a worker that is already waiting behind the version in use', () => {
    const registration = new FakeRegistration();
    const waiting = new FakeWorker();
    registration.waiting = waiting;
    const onWaiting = vi.fn();
    watchForUpdates(registration, new FakeContainer({}), onWaiting);
    expect(onWaiting).toHaveBeenCalledWith(waiting);
  });

  it('offers a new worker once it has finished installing', () => {
    const registration = new FakeRegistration();
    const onWaiting = vi.fn();
    watchForUpdates(registration, new FakeContainer({}), onWaiting);
    const worker = new FakeWorker();
    registration.startUpdate(worker);
    expect(onWaiting).not.toHaveBeenCalled();
    worker.install();
    expect(onWaiting).toHaveBeenCalledWith(worker);
  });

  it('stays quiet on the very first install, when there is nothing to replace', () => {
    const registration = new FakeRegistration();
    const onWaiting = vi.fn();
    watchForUpdates(registration, new FakeContainer(null), onWaiting);
    const worker = new FakeWorker();
    registration.startUpdate(worker);
    worker.install();
    expect(onWaiting).not.toHaveBeenCalled();
  });
});

describe('applyUpdate', () => {
  it('asks the waiting worker to take over, then reloads once', () => {
    const worker = new FakeWorker();
    const container = new FakeContainer({});
    const reload = vi.fn();
    applyUpdate(worker, container, reload);
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).not.toHaveBeenCalled();

    container.dispatchEvent(new Event('controllerchange'));
    container.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledOnce();
  });

  it('reloads straight away if another tab already switched to the new version', () => {
    const worker = new FakeWorker();
    worker.state = 'activated';
    const reload = vi.fn();
    applyUpdate(worker, new FakeContainer({}), reload);
    expect(reload).toHaveBeenCalledOnce();
    expect(worker.postMessage).not.toHaveBeenCalled();
  });

  it('reloads straight away if the worker already controls the page', () => {
    const worker = new FakeWorker();
    worker.state = 'activating';
    const reload = vi.fn();
    applyUpdate(worker, new FakeContainer(worker), reload);
    expect(reload).toHaveBeenCalledOnce();
  });
});
