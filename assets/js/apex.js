// Original examples keyed to the printed pages of the Apex Developer Guide, Winter '27.
const apexLibrary = [
  {
    topic: "Queries and access", context: "Apex class", pages: "pp. 28, 71",
    title: "Bulk-safe Account query",
    description: "Read a set of accounts in one query. User mode checks record and field access.",
    code: `public with sharing class AccountReader {
    public static List<Account> read(Set<Id> ids) {
        if (ids == null || ids.isEmpty()) return new List<Account>();
        return [SELECT Id, Name FROM Account
                WHERE Id IN :ids WITH USER_MODE];
    }
}`
  },
  {
    topic: "Language basics", context: "Execute Anonymous", pages: "pp. 45–48",
    title: "Handle a missing parent",
    description: "Safe navigation stops at a missing account. The null coalescing operator supplies a display name.",
    code: `Contact person = new Contact(LastName = 'Singh');
String label = person.Account?.Name ?? 'No account';
Assert.areEqual('No account', label);`
  },
  {
    topic: "Language basics", context: "Execute Anonymous", pages: "pp. 53–54",
    title: "Route a priority with switch",
    description: "Group several values in one branch and handle unknown priorities with when else.",
    code: `String priority = 'High';
Integer hours;
switch on priority {
    when 'Critical', 'High' { hours = 2; }
    when 'Medium' { hours = 8; }
    when else { hours = 24; }
}
Assert.areEqual(2, hours);`
  },
  {
    topic: "Language basics", context: "Apex class", pages: "p. 79",
    title: "Define a custom exception",
    description: "Give callers a specific exception they can catch when a quantity falls outside the allowed range.",
    code: `public with sharing class OrderRules {
    public class QuantityException extends Exception {}
    public static void validate(Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new QuantityException('Enter a positive quantity.');
        }
    }
}`
  },
  {
    topic: "Collections", context: "Execute Anonymous", pages: "pp. 28–32",
    title: "Deduplicate and sort values",
    description: "A Set removes duplicates. Convert it to a List before sorting for display.",
    code: `List<String> cities = new List<String>{'Pune', 'Delhi', 'Pune'};
Set<String> uniqueCities = new Set<String>(cities);
List<String> sortedCities = new List<String>(uniqueCities);
sortedCities.sort();
Assert.areEqual('Delhi, Pune', String.join(sortedCities, ', '));`
  },
  {
    topic: "Collections", context: "Execute Anonymous", pages: "pp. 32–34, 48",
    title: "Count items by key",
    description: "Use a Map to track counts in one pass. Start unseen keys at zero.",
    code: `Map<String, Integer> totals = new Map<String, Integer>();
for (String region : new List<String>{'East', 'West', 'East'}) {
    totals.put(region, (totals.get(region) ?? 0) + 1);
}
Assert.areEqual(2, totals.get('East'));`
  },
  {
    topic: "Queries and access", context: "Execute Anonymous", pages: "pp. 210–211",
    title: "Bind values in dynamic SOQL",
    description: "Pass the search pattern separately from the query text. Keep object and field names fixed.",
    code: `String query = 'SELECT Id, Name FROM Account ' +
    'WHERE Name LIKE :pattern ORDER BY Name LIMIT 20';
Map<String, Object> binds = new Map<String, Object>{
    'pattern' => 'Acme%'
};
List<SObject> rows = Database.queryWithBinds(
    query, binds, AccessLevel.USER_MODE
);
System.debug(rows.size());`
  },
  {
    topic: "Queries and access", context: "Execute Anonymous", pages: "pp. 28, 32, 541",
    title: "Measure query usage",
    description: "Compare the number of SOQL statements before and after a query with the current transaction limit.",
    code: `Integer initialCount = Limits.getQueries();
List<Account> sample = [SELECT Id FROM Account WITH USER_MODE LIMIT 5];
System.debug('Queries used here: ' + (Limits.getQueries() - initialCount));
System.debug('Remaining: ' + (Limits.getLimitQueries() - Limits.getQueries()));`
  },
  {
    topic: "DML and transactions", context: "Execute Anonymous · writes data", pages: "pp. 140–143",
    title: "Insert a list in one operation",
    description: "Build the list first, then insert both accounts in user mode. Successful inserts populate each record’s Id.",
    code: `List<Account> offices = new List<Account>();
for (String city : new List<String>{'Pune', 'Delhi'}) {
    offices.add(new Account(Name = 'Demo ' + city, BillingCity = city));
}
insert as user offices;
System.debug(offices[0].Id);`
  },
  {
    topic: "DML and transactions", context: "Execute Anonymous · writes data", pages: "pp. 146, 157",
    title: "Inspect partial insert failures",
    description: "The second account lacks a name. With allOrNone set to false, valid records can still be saved.",
    code: `List<Account> rows = new List<Account>{
    new Account(Name = 'Demo West'), new Account()
};
Database.SaveResult[] results = Database.insert(
    rows, false, AccessLevel.USER_MODE
);
for (Integer i = 0; i < results.size(); i++) {
    for (Database.Error err : results[i].getErrors()) {
        System.debug('Row ' + i + ' — ' + err.getStatusCode());
    }
}`
  },
  {
    topic: "DML and transactions", context: "Execute Anonymous · runs DML", pages: "pp. 161–163",
    title: "Roll back to a savepoint",
    description: "Run an insert and undo its database changes in finally. The insert can still invoke automation.",
    code: `Savepoint marker = Database.setSavepoint();
try {
    Account draft = new Account(Name = 'Temporary demo');
    insert as user draft;
    System.debug(draft.Id);
} finally {
    Database.rollback(marker);
}`
  },
  {
    topic: "Triggers", context: "Account trigger", pages: "pp. 272–277",
    title: "Normalize incoming names",
    description: "In a before trigger, edit each incoming record directly. No extra update statement is needed.",
    code: `trigger TrimAccountNames on Account (before insert, before update) {
    for (Account row : Trigger.new) {
        if (row.Name != null) row.Name = row.Name.trim();
    }
}`
  },
  {
    topic: "Triggers", context: "Case trigger", pages: "pp. 272–277",
    title: "Detect changes to case ownership",
    description: "Compare each updated case with its prior version by Id. Collect changed IDs for bulk processing.",
    code: `trigger TrackCaseOwners on Case (after update) {
    Set<Id> changed = new Set<Id>();
    for (Case current : Trigger.new) {
        if (current.OwnerId != Trigger.oldMap.get(current.Id).OwnerId) {
            changed.add(current.Id);
        }
    }
    System.debug('Reassigned cases: ' + changed.size());
}`
  },
  {
    topic: "Triggers", context: "Contact trigger", pages: "pp. 272–279",
    title: "Validate related accounts in bulk",
    description: "Collect parent IDs once. This sample rule requires a visible account with a billing country for linked contacts.",
    code: `trigger CheckContactCountry on Contact (before insert, before update) {
    Set<Id> ids = new Set<Id>();
    for (Contact c : Trigger.new) {
        if (c.AccountId != null) ids.add(c.AccountId);
    }
    Map<Id, Account> parents = new Map<Id, Account>([
        SELECT Id, BillingCountry FROM Account
        WHERE Id IN :ids WITH USER_MODE
    ]);
    for (Contact c : Trigger.new) {
        if (c.AccountId != null &&
            String.isBlank(parents.get(c.AccountId)?.BillingCountry)) {
            c.addError('Choose an accessible account with a billing country.');
        }
    }
}`
  },
  {
    topic: "Asynchronous Apex", context: "Apex class", pages: "pp. 290–294",
    title: "Queueable account audit",
    description: "Pass account IDs into a background job and count matching contacts in a separate transaction.",
    code: `public with sharing class ContactAudit implements Queueable {
    private Set<Id> accountIds;
    public ContactAudit(Set<Id> ids) {
        accountIds = ids;
    }
    public void execute(QueueableContext context) {
        Integer total = [SELECT COUNT() FROM Contact
                         WHERE AccountId IN :accountIds WITH USER_MODE];
        System.debug('Related contacts: ' + total);
    }
}`
  },
  {
    topic: "Asynchronous Apex", context: "Execute Anonymous · starts a job", pages: "pp. 291–294",
    title: "Enqueue and track a job",
    description: "Save ContactAudit first. Use the returned job ID to check progress under Setup → Apex Jobs.",
    code: `Map<Id, Account> accounts = new Map<Id, Account>([
    SELECT Id FROM Account WITH USER_MODE LIMIT 20
]);
if (!accounts.isEmpty()) {
    Id jobId = System.enqueueJob(new ContactAudit(accounts.keySet()));
    System.debug(jobId);
}`
  },
  {
    topic: "Asynchronous Apex", context: "Apex class", pages: "pp. 310–316",
    title: "Batch Apex with a running count",
    description: "Database.Stateful preserves the instance counter across batches. The finish method reports the total processed.",
    code: `public with sharing class MissingPhoneAudit
        implements Database.Batchable<Account>, Database.Stateful {
    private Integer processed = 0;
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id FROM Account WHERE Phone = null WITH USER_MODE
        ]);
    }
    public void execute(Database.BatchableContext bc, List<Account> scope) {
        processed += scope.size();
    }
    public void finish(Database.BatchableContext bc) {
        System.debug('Missing phone: ' + processed);
    }
}`
  },
  {
    topic: "Asynchronous Apex", context: "Apex class", pages: "pp. 302–305, 310–316",
    title: "Schedule a batch audit",
    description: "Save MissingPhoneAudit first. Schedule this class through Setup → Apex Classes → Schedule Apex.",
    code: `public with sharing class PhoneAuditSchedule implements Schedulable {
    public void execute(SchedulableContext context) {
        Database.executeBatch(new MissingPhoneAudit(), 200);
    }
}`
  },
  {
    topic: "Flow and LWC", context: "Apex class", pages: "pp. 94–95",
    title: "Expose a cacheable LWC method",
    description: "Return a read-only contact list for a record page. Skip the query when the component has no account ID.",
    code: `public with sharing class ContactPanel {
    @AuraEnabled(cacheable=true)
    public static List<Contact> loadContacts(Id accountId) {
        if (accountId == null) return new List<Contact>();
        return [SELECT Id, Name FROM Contact
                WHERE AccountId = :accountId WITH USER_MODE
                ORDER BY LastName, Id LIMIT 50];
    }
}`
  },
  {
    topic: "Flow and LWC", context: "Apex class", pages: "pp. 96–102",
    title: "Create an invocable Flow action",
    description: "Return one normalized value per input in the original order so each Flow interview receives its own result.",
    code: `public with sharing class NormalizeEmails {
    @InvocableMethod(label='Normalize email addresses')
    public static List<String> normalize(List<String> emails) {
        List<String> results = new List<String>();
        for (String email : emails) {
            results.add(String.isBlank(email) ? null : email.trim().toLowerCase());
        }
        return results;
    }
}`
  },
  {
    topic: "Integrations", context: "Apex class", pages: "pp. 620–622, 638",
    title: "HTTP callout with a named credential",
    description: "Configure a named credential called InventoryApi and grant principal access. The service must expose GET /health.",
    code: `public with sharing class InventoryHealth {
    public static Boolean isOnline() {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:InventoryApi/health');
        req.setMethod('GET');
        req.setTimeout(5000);
        HttpResponse res = new Http().send(req);
        return res.getStatusCode() == 200;
    }
}`
  },
  {
    topic: "Integrations", context: "Apex REST class", pages: "pp. 334–342",
    title: "Read accounts through Apex REST",
    description: "An authenticated GET to /services/apexrest/account-preview returns up to ten accounts visible to the caller.",
    code: `@RestResource(urlMapping='/account-preview')
global with sharing class AccountPreview {
    @HttpGet
    global static List<Account> readAccounts() {
        return [SELECT Id, Name FROM Account WITH USER_MODE
                ORDER BY Name, Id LIMIT 10];
    }
}`
  },
  {
    topic: "Testing", context: "Apex test class", pages: "pp. 737–739, 747",
    title: "Test a bulk query with shared data",
    description: "Save AccountReader first. Create isolated accounts once and verify both the populated and empty input paths.",
    code: `@IsTest
private with sharing class AccountReaderTest {
    @TestSetup
    static void seed() {
        insert as user new List<Account>{
            new Account(Name = 'Sample One'), new Account(Name = 'Sample Two')
        };
    }
    @IsTest
    static void readsBoth() {
        Map<Id, Account> sample = new Map<Id, Account>([
            SELECT Id FROM Account WHERE Name LIKE 'Sample %' WITH USER_MODE
        ]);
        Test.startTest();
        List<Account> found = AccountReader.read(sample.keySet());
        Test.stopTest();
        Assert.areEqual(2, found.size());
    }
    @IsTest
    static void handlesEmptyInput() {
        Assert.isTrue(AccountReader.read(new Set<Id>()).isEmpty());
    }
}`
  },
  {
    topic: "Testing", context: "Apex test class", pages: "pp. 639–641",
    title: "Mock an HTTP callout",
    description: "Save InventoryHealth first. Replace the network call with a controlled response and check the request method and endpoint.",
    code: `@IsTest
private with sharing class InventoryHealthTest {
    private class HealthMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            Assert.areEqual('GET', req.getMethod());
            Assert.areEqual('callout:InventoryApi/health', req.getEndpoint());
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            return res;
        }
    }
    @IsTest
    static void acceptsHealthyResponse() {
        Test.setMock(HttpCalloutMock.class, new HealthMock());
        Test.startTest();
        Boolean online = InventoryHealth.isOnline();
        Test.stopTest();
        Assert.isTrue(online);
    }
}`
  }
];
