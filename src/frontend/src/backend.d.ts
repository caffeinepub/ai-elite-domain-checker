import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DNSRecords {
    cnameRecords: Array<string | null>;
    mxRecords: Array<string | null>;
    aRecords: Array<string | null>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface DomainVerificationHistoryEntry {
    hostingProvider?: string;
    dnsRecords: DNSRecords;
    verificationSuccess: boolean;
    timestamp: Time;
    domainStatus: boolean;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface DomainRecord {
    currentVerificationSuccess: boolean;
    verificationHistory: Array<DomainVerificationHistoryEntry>;
    currentDnsRecords: DNSRecords;
    currentHostingProvider?: string;
    currentStatus: boolean;
    lastVerificationTime: Time;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface backendInterface {
    getAllDomainRecords(): Promise<Array<[string, DomainRecord]>>;
    getDomainRecord(domain: string): Promise<DomainRecord>;
    getSortedDomainVerificationHistory(domain: string): Promise<Array<DomainVerificationHistoryEntry>>;
    getVerificationHistory(): Promise<Array<[string, Array<DomainVerificationHistoryEntry>]>>;
    getVerificationSuccess(domain: string): Promise<boolean>;
    performDailyMonitoring(): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    verifyAndStoreDomain(domain: string): Promise<void>;
}
