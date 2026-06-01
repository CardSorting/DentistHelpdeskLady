export class InMemoryEventBus {
  constructor() {
    this.handlers = new Map();
  }

  subscribe(eventType, handler) {
    const handlers = this.handlers.get(eventType) || new Set();
    handlers.add(handler);
    this.handlers.set(eventType, handlers);

    return () => {
      const currentHandlers = this.handlers.get(eventType);
      if (!currentHandlers) {
        return;
      }

      currentHandlers.delete(handler);
    };
  }

  publish(event) {
    const directHandlers = this.handlers.get(event.type) || new Set();
    const allHandlers = this.handlers.get("*") || new Set();

    [...directHandlers, ...allHandlers].forEach((handler) => handler(event));

    return event;
  }
}