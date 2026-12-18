// SOQL examples and interview practice for the Code library.
const soqlLibrary = [
  {
    topic: "Basics",
    title: "Recent open cases",
    description: "Use IsClosed to include every open status.",
    code: `SELECT Id, CaseNumber, Subject, Status, Owner.Name, CreatedDate
FROM Case
WHERE IsClosed = false
ORDER BY CreatedDate DESC, Id DESC
LIMIT 50`
  },
  {
    topic: "Basics",
    title: "Cases from the last 30 days",
    description: "LAST_N_DAYS includes today.",
    code: `SELECT Id, CaseNumber, Subject, CreatedDate
FROM Case
WHERE CreatedDate = LAST_N_DAYS:30`
  },
  {
    topic: "Basics",
    title: "Cases created today",
    description: "TODAY uses the current user’s day.",
    code: `SELECT Id, CaseNumber
FROM Case
WHERE CreatedDate = TODAY`
  },
  {
    topic: "Filters",
    title: "High-priority cases",
    description: "Combine status, priority and creation date with AND.",
    code: `SELECT Id, Subject, Status
FROM Case
WHERE IsClosed = false
AND Priority = 'High'
AND CreatedDate = THIS_MONTH`
  },
  {
    topic: "Filters",
    title: "Accounts in three states",
    description: "OR accepts a match on any listed state.",
    code: `SELECT Id, Name
FROM Account
WHERE BillingState = 'NY'
OR BillingState = 'CA'
OR BillingState = 'TX'`
  },
  {
    topic: "Filters",
    title: "Match several statuses",
    description: "Adjust the status values to your org.",
    code: `SELECT Id, Subject, Status
FROM Case
WHERE Status IN ('New', 'Open', 'Pending')`
  },
  {
    topic: "Filters",
    title: "Exclude statuses",
    description: "NOT IN excludes each listed value.",
    code: `SELECT Id, Subject
FROM Case
WHERE Status NOT IN ('Closed', 'Resolved')`
  },
  {
    topic: "Filters",
    title: "Names starting with CVS",
    description: "The trailing % matches any suffix.",
    code: `SELECT Id, Name
FROM Account
WHERE Name LIKE 'CVS%'`
  },
  {
    topic: "Filters",
    title: "Names containing Health",
    description: "Use % on both sides for a substring.",
    code: `SELECT Id, Name
FROM Account
WHERE Name LIKE '%Health%'`
  },
  {
    topic: "Filters",
    title: "Names ending in Corp",
    description: "The leading % matches any prefix.",
    code: `SELECT Id, Name
FROM Account
WHERE Name LIKE '%Corp'`
  },
  {
    topic: "Relationships",
    title: "Case owner and account",
    description: "Use TYPEOF for fields specific to user owners. Replace the record type with yours.",
    code: `SELECT Id, Subject, Owner.Name, Account.Name,
       Account.BillingCity, RecordType.DeveloperName,
       TYPEOF Owner WHEN User THEN Email, Profile.Name END
FROM Case
WHERE RecordType.DeveloperName = 'PDMS_Case'`
  },
  {
    topic: "Relationships",
    title: "Cases and contacts for one account",
    description: "Two child subqueries return separate lists for each account.",
    code: `SELECT Id, Name,
    (SELECT Id, Subject, Status FROM Cases WHERE IsClosed = false),
    (SELECT Id, FirstName, LastName, Email FROM Contacts)
FROM Account
WHERE Name = 'CVS Health'`
  },
  {
    topic: "Relationships",
    title: "Case owner’s manager",
    description: "Queues have no manager. Request manager fields only for users.",
    code: `SELECT Id, Subject,
       TYPEOF Owner WHEN User THEN Manager.Name, Manager.Email END
FROM Case`
  },
  {
    topic: "Semi-joins and anti-joins",
    title: "Accounts with contacts",
    description: "A semi-join requires a related contact.",
    code: `SELECT Id, Name
FROM Account
WHERE Id IN (SELECT AccountId FROM Contact WHERE AccountId != null)`
  },
  {
    topic: "Semi-joins and anti-joins",
    title: "Accounts without contacts",
    description: "An anti-join excludes accounts linked to a contact.",
    code: `SELECT Id, Name
FROM Account
WHERE Id NOT IN (SELECT AccountId FROM Contact WHERE AccountId != null)`
  },
  {
    topic: "Semi-joins and anti-joins",
    title: "Accounts with open cases",
    description: "Match any case that is still open.",
    code: `SELECT Id, Name
FROM Account
WHERE Id IN (SELECT AccountId FROM Case WHERE IsClosed = false AND AccountId != null)`
  },
  {
    topic: "Semi-joins and anti-joins",
    title: "Contacts without opportunity roles",
    description: "Exclude contacts already linked through OpportunityContactRole.",
    code: `SELECT Id, FirstName, LastName
FROM Contact
WHERE Id NOT IN (SELECT ContactId FROM OpportunityContactRole)`
  },
  {
    topic: "Semi-joins and anti-joins",
    title: "Queue-owned cases",
    description: "Match owner IDs against queue groups.",
    code: `SELECT Id, CaseNumber, OwnerId
FROM Case
WHERE OwnerId IN (SELECT Id FROM Group WHERE Type = 'Queue')`
  },
  {
    topic: "Aggregates",
    title: "Cases by status",
    description: "Each status produces one row.",
    code: `SELECT Status, COUNT(Id) totalCases
FROM Case
GROUP BY Status`
  },
  {
    topic: "Aggregates",
    title: "Contacts per account",
    description: "Exclude contacts that have no account.",
    code: `SELECT AccountId, COUNT(Id) contactCount
FROM Contact
WHERE AccountId != null
GROUP BY AccountId`
  },
  {
    topic: "Aggregates",
    title: "Accounts with over 100 contacts",
    description: "HAVING filters the grouped counts.",
    code: `SELECT AccountId, COUNT(Id) contactCount
FROM Contact
WHERE AccountId != null
GROUP BY AccountId
HAVING COUNT(Id) > 100`
  },
  {
    topic: "Aggregates",
    title: "Turnaround by record type",
    description: "Replace PDMS_TAT_Days__c with your numeric field.",
    code: `SELECT
    RecordType.DeveloperName,
    COUNT(Id) total,
    AVG(PDMS_TAT_Days__c) avgTAT,
    MAX(PDMS_TAT_Days__c) maxTAT,
    MIN(PDMS_TAT_Days__c) minTAT
FROM Case
WHERE CreatedDate = THIS_YEAR
GROUP BY RecordType.DeveloperName`
  },
  {
    topic: "Aggregates",
    title: "Distinct case owners",
    description: "Count each open case owner once.",
    code: `SELECT COUNT_DISTINCT(OwnerId) uniqueOwners
FROM Case
WHERE IsClosed = false`
  },
  {
    topic: "Aggregates",
    title: "Won revenue over 1 million",
    description: "Filter opportunities before grouping, then filter the revenue totals.",
    code: `SELECT AccountId, SUM(Amount) totalRevenue
FROM Opportunity
WHERE StageName = 'Closed Won' AND AccountId != null
GROUP BY AccountId
HAVING SUM(Amount) > 1000000`
  },
  {
    topic: "Sorting and pagination",
    title: "Ten newest cases",
    description: "Break timestamp ties with Id.",
    code: `SELECT Id, CaseNumber, Subject, CreatedDate
FROM Case
ORDER BY CreatedDate DESC, Id DESC
LIMIT 10`
  },
  {
    topic: "Sorting and pagination",
    title: "Accounts A–Z",
    description: "Sort by account name in ascending order.",
    code: `SELECT Id, Name
FROM Account
ORDER BY Name ASC`
  },
  {
    topic: "Sorting and pagination",
    title: "Priority and creation date",
    description: "Sort by priority first, then show the newest cases in each group.",
    code: `SELECT Id, Subject, Priority, CreatedDate
FROM Case
ORDER BY Priority ASC, CreatedDate DESC`
  },
  {
    topic: "Sorting and pagination",
    title: "First ten cases",
    description: "Start at offset zero.",
    code: `SELECT Id, Subject
FROM Case
ORDER BY CreatedDate DESC, Id DESC
LIMIT 10
OFFSET 0`
  },
  {
    topic: "Sorting and pagination",
    title: "Second page of cases",
    description: "Skip the first ten records.",
    code: `SELECT Id, Subject
FROM Case
ORDER BY CreatedDate DESC, Id DESC
LIMIT 10
OFFSET 10`
  },
  {
    topic: "Sorting and pagination",
    title: "Third page of cases",
    description: "Skip twenty records. SOQL supports offsets up to 2,000.",
    code: `SELECT Id, Subject
FROM Case
ORDER BY CreatedDate DESC, Id DESC
LIMIT 10
OFFSET 20`
  },
  {
    topic: "Null checks",
    title: "Cases without an account",
    description: "Use = null for a missing lookup.",
    code: `SELECT Id, CaseNumber
FROM Case
WHERE AccountId = NULL`
  },
  {
    topic: "Null checks",
    title: "Cases with an account",
    description: "Use != null to require a parent record.",
    code: `SELECT Id, CaseNumber, AccountId
FROM Case
WHERE AccountId != NULL`
  },
  {
    topic: "Null checks",
    title: "Missing descriptions",
    description: "Apex • Check the long text field after retrieval on a bounded sample.",
    code: `for (Case c : [SELECT Id, Description FROM Case LIMIT 100]) {
    if (String.isBlank(c.Description)) System.debug(c.Id);
}`
  },
  {
    topic: "Null checks",
    title: "Contacts without an email",
    description: "Find contacts that need an email address.",
    code: `SELECT Id, FirstName, LastName
FROM Contact
WHERE Email = null`
  },
  {
    topic: "Dates",
    title: "Cases created in 2026",
    description: "Use an exclusive upper bound to include the full final day in UTC.",
    code: `SELECT Id, Subject, CreatedDate
FROM Case
WHERE CreatedDate >= 2026-01-01T00:00:00Z
AND   CreatedDate < 2027-01-01T00:00:00Z`
  },
  {
    topic: "Dates",
    title: "Rolling seven-day window",
    description: "Apex • Bind a timestamp for exactly seven days ago.",
    code: `Datetime cutoff = System.now().addDays(-7);
List<Case> recent = [SELECT Id FROM Case WHERE CreatedDate >= :cutoff];`
  },
  {
    topic: "Dates",
    title: "Cases closed this quarter",
    description: "Filter by ClosedDate and the case closure flag.",
    code: `SELECT Id, ClosedDate
FROM Case
WHERE IsClosed = true
AND ClosedDate = THIS_QUARTER`
  },
  {
    topic: "Dates",
    title: "Today",
    description: "Use a relative date instead of a fixed timestamp.",
    code: `SELECT Id FROM Case WHERE CreatedDate = TODAY`
  },
  {
    topic: "Dates",
    title: "Yesterday",
    description: "Match the previous calendar day.",
    code: `SELECT Id FROM Case WHERE CreatedDate = YESTERDAY`
  },
  {
    topic: "Dates",
    title: "This week",
    description: "Match the current calendar week.",
    code: `SELECT Id FROM Case WHERE CreatedDate = THIS_WEEK`
  },
  {
    topic: "Dates",
    title: "Last month",
    description: "Match the previous calendar month.",
    code: `SELECT Id FROM Case WHERE CreatedDate = LAST_MONTH`
  },
  {
    topic: "Dates",
    title: "Past 90 days",
    description: "LAST_N_DAYS includes today.",
    code: `SELECT Id FROM Case WHERE CreatedDate = LAST_N_DAYS:90`
  },
  {
    topic: "Dates",
    title: "Upcoming close dates",
    description: "Use a future date literal on opportunity close dates.",
    code: `SELECT Id, Name, CloseDate FROM Opportunity
WHERE CloseDate = NEXT_N_DAYS:30`
  },
  {
    topic: "Locking",
    title: "Lock cases for an update",
    description: "Apex • Bind the target IDs. Locks last until the transaction ends.",
    code: `List<Case> locked = [
    SELECT Id, Status FROM Case
    WHERE Id IN :caseIds AND IsClosed = false
    FOR UPDATE
];`
  },
  {
    topic: "Interview scenarios",
    title: "Duplicate contact emails",
    description: "Exclude blank addresses before grouping.",
    code: `SELECT Email, COUNT(Id) total
FROM Contact
WHERE Email != null
GROUP BY Email
HAVING COUNT(Id) > 1`
  },
  {
    topic: "Interview scenarios",
    title: "Accounts with over five open cases",
    description: "Count only open cases linked to an account.",
    code: `SELECT AccountId, COUNT(Id) openCases
FROM Case
WHERE IsClosed = false
AND AccountId != null
GROUP BY AccountId
HAVING COUNT(Id) > 5`
  },
  {
    topic: "Interview scenarios",
    title: "Owners with over 50 cases",
    description: "OwnerId can identify a user or a queue.",
    code: `SELECT OwnerId, COUNT(Id) caseCount
FROM Case
GROUP BY OwnerId
HAVING COUNT(Id) > 50`
  },
  {
    topic: "Interview scenarios",
    title: "Unchanged timestamps",
    description: "Apex • Compare the two fields in code. Matching timestamps alone do not prove a record was never edited.",
    code: `for (Case c : [SELECT Id, CreatedDate, LastModifiedDate
               FROM Case WHERE CreatedDate = THIS_YEAR]) {
    if (c.CreatedDate == c.LastModifiedDate) System.debug(c.Id);
}`
  },
  {
    topic: "Interview scenarios",
    title: "All queues",
    description: "Queues are Group records with type Queue.",
    code: `SELECT Id, Name, DeveloperName
FROM Group
WHERE Type = 'Queue'`
  },
  {
    topic: "Interview scenarios",
    title: "Cases in a named queue",
    description: "Replace the queue developer name with one from your org.",
    code: `SELECT Id, CaseNumber, OwnerId FROM Case
WHERE OwnerId IN (
    SELECT Id FROM Group
    WHERE Type = 'Queue' AND DeveloperName = 'PDMS_Provider_Queue'
)`
  },
  {
    topic: "Interview scenarios",
    title: "Contacts with multiple accounts",
    description: "Requires Contacts to Multiple Accounts. Count distinct active account relationships.",
    code: `SELECT ContactId, COUNT_DISTINCT(AccountId) accountCount
FROM AccountContactRelation
WHERE IsActive = true
GROUP BY ContactId
HAVING COUNT_DISTINCT(AccountId) > 1`
  },
  {
    topic: "Relationships",
    title: "Contacts and parent accounts",
    description: "Retrieve contacts with their parent account name.",
    code: `SELECT Id, Name, Account.Name FROM Contact LIMIT 100`
  },
  {
    topic: "Mock interview",
    title: "Q1 · New York accounts",
    description: "Get Id, Name, Phone of all Accounts where BillingCity is 'New York'.",
    code: `SELECT Id, Name, Phone
FROM Account
WHERE BillingCity = 'New York'`,
    round: "Round 1 · Basic",
    note: "Filter the BillingCity field on Account."
  },
  {
    topic: "Mock interview",
    title: "Q2 · Case statuses",
    description: "Get Id, Subject, Status of all Cases where Status is either 'New' or 'Open' or 'Pending'.",
    code: `SELECT Id, Subject, Status
FROM Case
WHERE Status IN ('New', 'Open', 'Pending')`,
    round: "Round 1 · Basic",
    note: "IN groups the allowed values in one condition."
  },
  {
    topic: "Mock interview",
    title: "Q3 · Sort contacts",
    description: "Get Id, FirstName, LastName of all Contacts where Email is not null, sorted by LastName A to Z.",
    code: `SELECT Id, FirstName, LastName
FROM Contact
WHERE Email != null
ORDER BY LastName ASC`,
    round: "Round 1 · Basic",
    note: "Remove missing emails before sorting by last name."
  },
  {
    topic: "Mock interview",
    title: "Q4 · Owner profiles",
    description: "Get Id, CaseNumber, Subject and the Owner's Name and Owner's Profile Name from Case, only for Cases created in the last 60 days.",
    code: `SELECT Id, CaseNumber, Subject,
       Owner.Name,
       TYPEOF Owner WHEN User THEN Profile.Name END
FROM Case
WHERE CreatedDate = LAST_N_DAYS:60`,
    round: "Round 2 · Intermediate",
    note: "A queue has no user profile. TYPEOF selects Profile.Name for user owners."
  },
  {
    topic: "Mock interview",
    title: "Q5 · Accounts with contacts",
    description: "Get all Accounts that have at least one Contact (use Semi-Join).",
    code: `SELECT Id, Name
FROM Account
WHERE Id IN (SELECT AccountId FROM Contact WHERE AccountId != null)`,
    round: "Round 2 · Intermediate",
    note: "The subquery returns the account IDs to include."
  },
  {
    topic: "Mock interview",
    title: "Q6 · Unlinked contacts",
    description: "Get all Contacts that are NOT linked to any Account (AccountId is null).",
    code: `SELECT Id, FirstName, LastName
FROM Contact
WHERE AccountId = null`,
    round: "Round 2 · Intermediate",
    note: "A missing lookup is null."
  },
  {
    topic: "Mock interview",
    title: "Q7 · Cases per status",
    description: "Count how many Cases exist per Status, show Status and the count.",
    code: `SELECT Status, COUNT(Id) totalCases
FROM Case
GROUP BY Status`,
    round: "Round 3 · Aggregate",
    note: "GROUP BY creates one result per status."
  },
  {
    topic: "Mock interview",
    title: "Q8 · Contact counts",
    description: "Find all Accounts that have more than 3 Contacts, show AccountId and the count.",
    code: `SELECT AccountId, COUNT(Id) contactCount
FROM Contact
WHERE AccountId != null
GROUP BY AccountId
HAVING COUNT(Id) > 3`,
    round: "Round 3 · Aggregate",
    note: "Use HAVING to filter counts after grouping."
  },
  {
    topic: "Mock interview",
    title: "Q9 · Won revenue",
    description: "Find the total Amount of all 'Closed Won' Opportunities, grouped by AccountId, only show accounts where total is greater than $500,000.",
    code: `SELECT AccountId, SUM(Amount) totalRevenue
FROM Opportunity
WHERE StageName = 'Closed Won' AND AccountId != null
GROUP BY AccountId
HAVING SUM(Amount) > 500000`,
    round: "Round 3 · Aggregate",
    note: "Filter by stage before summing each account’s revenue."
  },
  {
    topic: "Mock interview",
    title: "Q10 · Duplicate emails",
    description: "Find all duplicate Contact emails, show the Email and how many times it appears, only where count is more than 1.",
    code: `SELECT Email, COUNT(Id) total
FROM Contact
WHERE Email != null
GROUP BY Email
HAVING COUNT(Id) > 1`,
    round: "Round 4 · Advanced",
    note: "Exclude missing emails so they do not form a group."
  },
  {
    topic: "Mock interview",
    title: "Q11 · Queue ownership",
    description: "Get all Cases that are owned by a Queue (not a User).",
    code: `SELECT Id, CaseNumber, OwnerId
FROM Case
WHERE OwnerId IN (SELECT Id FROM Group WHERE Type = 'Queue')`,
    round: "Round 4 · Advanced",
    note: "Use Group.Type to identify queue owners."
  },
  {
    topic: "Mock interview",
    title: "Q12 · Accounts without open cases",
    description: "Get Id, Name of Accounts that have NO open Cases.",
    code: `SELECT Id, Name
FROM Account
WHERE Id NOT IN (
    SELECT AccountId
    FROM Case
    WHERE IsClosed = false
    AND AccountId != null
)`,
    round: "Round 4 · Advanced",
    note: "IsClosed covers every open status. Exclude cases with no account from the subquery."
  },
  {
    topic: "Apex patterns",
    title: "Trigger.new and Trigger.newMap",
    description: "Apex • In an after-update Case trigger, compare the new owner with the old owner.",
    code: `for (Case c : Trigger.new) {
    if (c.OwnerId != Trigger.oldMap.get(c.Id).OwnerId) {
        System.debug(Trigger.newMap.get(c.Id).OwnerId);
    }
}`
  },
  {
    topic: "Apex patterns",
    title: "Query accounts in bulk",
    description: "Apex • In a Case trigger, collect lookup IDs before issuing one query.",
    code: `Set<Id> accountIds = new Set<Id>();
for (Case c : Trigger.new) {
    if (c.AccountId != null) accountIds.add(c.AccountId);
}
Map<Id, Account> accountMap = new Map<Id, Account>(
    [SELECT Id, Name, BillingState FROM Account WHERE Id IN :accountIds]
);`
  },
  {
    topic: "Apex patterns",
    title: "Read aggregate results",
    description: "Apex • Use the alias to retrieve a count from AggregateResult.",
    code: `List<AggregateResult> results = [
    SELECT OwnerId, COUNT(Id) total
    FROM Case
    WHERE IsClosed = false
    GROUP BY OwnerId
    HAVING COUNT(Id) > 10
];
for (AggregateResult ar : results) {
    Id ownerId    = (Id) ar.get('OwnerId');
    Integer total = (Integer) ar.get('total');
}`
  },
  {
    topic: "Apex patterns",
    title: "Static SOQL and bind variables",
    description: "Apex • Bind input as data to prevent SOQL injection. Use = for one value and IN for a collection.",
    code: `String subject = 'Billing question';
List<Case> cases = [
    SELECT Id FROM Case WHERE Subject = :subject
];`
  },
  {
    topic: "Apex patterns",
    title: "Dynamic SOQL",
    description: "Apex • Bind values in Database.query. Allow only approved object and field names when building query text.",
    code: `String status = 'New';
String query = 'SELECT Id, Subject FROM Case WHERE Status = :status';
List<Case> cases = Database.query(query);`
  },
  {
    topic: "Apex patterns",
    title: "SOQL for loop",
    description: "Apex • Process batches of up to 200 records to reduce heap usage. Transaction row limits still apply.",
    code: `for (List<Case> batch : [SELECT Id, Subject FROM Case WHERE IsClosed = false]) {
    System.debug(batch.size());
}`
  },
  {
    topic: "Apex patterns",
    title: "Governor limits",
    description: "Apex • Check the query and row budgets for the current transaction.",
    code: `System.debug(Limits.getQueries() + ' / ' + Limits.getLimitQueries());
System.debug(Limits.getQueryRows() + ' / ' + Limits.getLimitQueryRows());`
  },
  {
    topic: "Apex patterns",
    title: "Custom metadata and settings",
    description: "Apex • Replace these example API names with your custom metadata, list setting and hierarchy setting.",
    code: `Map<String, PDMS_Queue_Routing_Code__mdt> routes =
    PDMS_Queue_Routing_Code__mdt.getAll();
CaseTriggerController__c config =
    CaseTriggerController__c.getValues('CaseTrigger');
MySettings__c settings = MySettings__c.getInstance();`
  },
  {
    topic: "Apex patterns",
    title: "Enforce read access",
    description: "Apex • Use user mode to enforce sharing, object permissions and field access for this query.",
    code: `List<Case> cases = [
    SELECT Id, Subject FROM Case
    WITH USER_MODE LIMIT 50
];`
  },
  {
    topic: "Quick reference",
    title: "SOQL clause order",
    description: "Salesforce Object Query Language reads records from a primary object. Use relationships for related data and separate DML for writes.",
    code: `SELECT AccountId, COUNT(Id) total
FROM Case
WHERE IsClosed = false AND AccountId != null
GROUP BY AccountId
HAVING COUNT(Id) > 5
ORDER BY COUNT(Id) DESC, AccountId ASC
LIMIT 10 OFFSET 0`
  },
  {
    topic: "Quick reference",
    title: "Query keywords",
    description: "Reference sheet for writing a query.",
    code: `SELECT       Fields to return
FROM         Primary object
WHERE        Filter records
IN / NOT IN  Include or exclude values or IDs
LIKE         % matches any sequence, _ one character
= null       Find missing values
WITH         Set access mode in Apex
GROUP BY     Group records
HAVING       Filter groups
ORDER BY     Sort ASC or DESC
LIMIT        Maximum rows
OFFSET       Rows to skip (up to 2,000)
FOR UPDATE   Lock selected records`
  }
];
