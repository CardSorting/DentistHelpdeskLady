export class RevenueWorkflowRunner {
  constructor({ engine, scenarioRepository, store }) {
    this.engine = engine;
    this.scenarioRepository = scenarioRepository;
    this.store = store;
  }

  async runScenario(id) {
    const scenario = this.scenarioRepository.getScenario(id);
    if (!scenario) {
      throw new Error(`Unknown DentalOS demo scenario: ${id}`);
    }

    return await this.engine.processPatientSignal(scenario);
  }

  async runAllScenarios() {
    const results = [];
    for (const scenario of this.scenarioRepository.listScenarios()) {
      results.push(await this.engine.processPatientSignal(scenario));
    }
    return results;
  }

  reset() {
    this.store.reset();
  }
}