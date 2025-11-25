export class ClientSafeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClientSafeError";
  }
}