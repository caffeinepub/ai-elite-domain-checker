import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import OutCall "http-outcalls/outcall";

actor {
  module DomainVerificationHistoryEntry {
    public func compare(entry1 : DomainVerificationHistoryEntry, entry2 : DomainVerificationHistoryEntry) : Order.Order {
      Int.compare(entry1.timestamp, entry2.timestamp);
    };
  };

  type DNSRecords = {
    aRecords : [?Text];
    cnameRecords : [?Text];
    mxRecords : [?Text];
  };

  type DomainVerificationHistoryEntry = {
    timestamp : Time.Time;
    domainStatus : Bool;
    dnsRecords : DNSRecords;
    hostingProvider : ?Text;
    verificationSuccess : Bool;
  };

  type DomainRecord = {
    verificationHistory : [DomainVerificationHistoryEntry];
    lastVerificationTime : Time.Time;
    currentStatus : Bool;
    currentDnsRecords : DNSRecords;
    currentHostingProvider : ?Text;
    currentVerificationSuccess : Bool;
  };

  let domainRecords = Map.empty<Text, DomainRecord>();

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  func defaultDnsRecords() : DNSRecords {
    {
      aRecords = [];
      cnameRecords = [];
      mxRecords = [];
    };
  };

  func defaultHistoryEntry() : DomainVerificationHistoryEntry {
    {
      timestamp = Time.now();
      domainStatus = false;
      dnsRecords = defaultDnsRecords();
      hostingProvider = null;
      verificationSuccess = false;
    };
  };

  func defaultDomainRecord() : DomainRecord {
    {
      verificationHistory = [defaultHistoryEntry()];
      lastVerificationTime = Time.now();
      currentStatus = false;
      currentDnsRecords = defaultDnsRecords();
      currentHostingProvider = null;
      currentVerificationSuccess = false;
    };
  };

  func runHttpGet(url : Text) : async Text {
    await OutCall.httpGetRequest(url, [], transform);
  };

  func validateDomain(domain : Text) : async {
    domainStatus : Bool;
    dnsRecords : DNSRecords;
    hostingProvider : ?Text;
    verificationSuccess : Bool;
  } {
    let response = await runHttpGet("https://domain-info.whoisxmlapi.com/api/v1?apiKey=at_FiQ1OjCnk9m6KYTAfnNFbluUE-rBQ&domainName=" # domain # "&outputFormat=JSON");

    {
      domainStatus = response.size() > 0;
      dnsRecords = {
        aRecords = [null];
        cnameRecords = [null];
        mxRecords = [null];
      };
      hostingProvider = null;
      verificationSuccess = response.size() > 0;
    };
  };

  public shared ({ caller }) func verifyAndStoreDomain(domain : Text) : async () {
    let validationResult = await validateDomain(domain);

    let historyEntry : DomainVerificationHistoryEntry = {
      timestamp = Time.now();
      domainStatus = validationResult.domainStatus;
      dnsRecords = validationResult.dnsRecords;
      hostingProvider = validationResult.hostingProvider;
      verificationSuccess = validationResult.verificationSuccess;
    };

    switch (domainRecords.get(domain)) {
      case (?existingRecord) {
        let newHistory = [historyEntry].concat(existingRecord.verificationHistory);
        let updatedRecord = {
          verificationHistory = newHistory;
          lastVerificationTime = Time.now();
          currentStatus = validationResult.domainStatus;
          currentDnsRecords = validationResult.dnsRecords;
          currentHostingProvider = validationResult.hostingProvider;
          currentVerificationSuccess = validationResult.verificationSuccess;
        };
        domainRecords.add(domain, updatedRecord);
      };
      case (null) {
        let newRecord = {
          verificationHistory = [historyEntry];
          lastVerificationTime = Time.now();
          currentStatus = validationResult.domainStatus;
          currentDnsRecords = validationResult.dnsRecords;
          currentHostingProvider = validationResult.hostingProvider;
          currentVerificationSuccess = validationResult.verificationSuccess;
        };
        domainRecords.add(domain, newRecord);
      };
    };
  };

  public query ({ caller }) func getDomainRecord(domain : Text) : async DomainRecord {
    switch (domainRecords.get(domain)) {
      case (?record) { record };
      case (null) { Runtime.trap("Domain not found") };
    };
  };

  public query ({ caller }) func getAllDomainRecords() : async [(Text, DomainRecord)] {
    domainRecords.toArray();
  };

  public query ({ caller }) func getSortedDomainVerificationHistory(domain : Text) : async [DomainVerificationHistoryEntry] {
    switch (domainRecords.get(domain)) {
      case (?record) { record.verificationHistory.sort() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func performDailyMonitoring() : async () {
    for ((domain, record) in domainRecords.entries()) {
      let validationResult = switch (await validateDomain(domain)) {
        case (result) { result };
      };

      let historyEntry : DomainVerificationHistoryEntry = {
        timestamp = Time.now();
        domainStatus = validationResult.domainStatus;
        dnsRecords = validationResult.dnsRecords;
        hostingProvider = validationResult.hostingProvider;
        verificationSuccess = validationResult.verificationSuccess;
      };

      let newHistory = [historyEntry].concat(record.verificationHistory);
      let updatedRecord = {
        verificationHistory = newHistory;
        lastVerificationTime = Time.now();
        currentStatus = validationResult.domainStatus;
        currentDnsRecords = validationResult.dnsRecords;
        currentHostingProvider = validationResult.hostingProvider;
        currentVerificationSuccess = validationResult.verificationSuccess;
      };
      domainRecords.add(domain, updatedRecord);
    };
  };

  public query ({ caller }) func getVerificationSuccess(domain : Text) : async Bool {
    switch (domainRecords.get(domain)) {
      case (?record) { record.currentVerificationSuccess };
      case (null) { false };
    };
  };

  public query ({ caller }) func getVerificationHistory() : async [(Text, [DomainVerificationHistoryEntry])] {
    let historyArray = domainRecords.toArray();
    historyArray.map(
      func((domain, record)) {
        (domain, record.verificationHistory.sort());
      }
    );
  };
};
