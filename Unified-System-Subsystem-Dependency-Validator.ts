// Unified-System-Subsystem-Dependency-Validator.ts
// SAIA-Class 300 — deterministic subsystem dependency validator.

export interface DependencyPacket {
  packetId: string;
  engineId: string;
  subsystemId: string;
  dependencies: string[];
  satisfied: Record<string, boolean>;
  timestampIso: string;
}

export type DependencyStatus =
  | "DEPENDENCIES_SATISFIED"
  | "MISSING_DEPENDENCY"
  | "UNSATISFIED_DEPENDENCY"
  | "INVALID_DEPENDENCY_SET"
  | "TIMESTAMP_ERROR";

export interface DependencyRuling {
  rulingId: string;
  packetId: string;
  status: DependencyStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface DependencyValidatorConfig {
  engineId: string;
  requireAll: boolean;
}

export class UnifiedSystemSubsystemDependencyValidator {
  private readonly config: DependencyValidatorConfig;

  constructor(config: DependencyValidatorConfig) {
    this.config = config;
  }

  public evaluate(packet: DependencyPacket): DependencyRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: DependencyPacket): DependencyStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!packet.dependencies || packet.dependencies.length === 0) {
      return "INVALID_DEPENDENCY_SET";
    }

    for (const dep of packet.dependencies) {
      if (!packet.satisfied.hasOwnProperty(dep)) {
        return "MISSING_DEPENDENCY";
      }
      if (this.config.requireAll && !packet.satisfied[dep]) {
        return "UNSATISFIED_DEPENDENCY";
      }
    }

    return "DEPENDENCIES_SATISFIED";
  }

  private describe(status: DependencyStatus): string {
    switch (status) {
      case "DEPENDENCIES_SATISFIED":
        return "All required subsystem dependencies satisfied.";
      case "MISSING_DEPENDENCY":
        return "A required dependency is missing from the packet.";
      case "UNSATISFIED_DEPENDENCY":
        return "A dependency exists but is not satisfied.";
      case "INVALID_DEPENDENCY_SET":
        return "Dependency list missing or invalid.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: DependencyPacket): string {
    return `DEPENDENCY-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_DEPENDENCY_VALIDATOR_CONFIG: DependencyValidatorConfig = {
  engineId: "Unified-System-Subsystem-Dependency-Validator-Class-300",
  requireAll: true,
};
