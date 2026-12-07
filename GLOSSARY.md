# Unsaid

A small site for messages that are hard to say out loud, each paired with a song. This glossary describes the product domain, not its storage or authentication implementation.

## Language

**Message**:
The words a visitor writes for someone, including themselves.
_Avoid_: Post, note, content

**Song**:
The track a visitor attaches to a Message to carry what the words cannot.
_Avoid_: Track, audio

**Submission**:
A stored Message together with its Song and Visibility.
_Avoid_: Post, entry, record

**Visibility**:
Whether a Submission is Public or Unlisted.
_Avoid_: Privacy, scope

**Public Submission**:
A Submission listed in the Collection and reachable by anyone.
_Avoid_: Published post

**Unlisted Submission**:
A Submission reachable only through its own link.
_Avoid_: Private

**Collection**:
The public list of Public Submissions.
_Avoid_: Feed, wall

**Actor**:
A pseudonymous continuity record for one visitor context. Not an account and not a person.
_Avoid_: User, account, identity

**Owner**:
The single authenticated person who moderates the site.
_Avoid_: Admin, user

**Account**:
The Owner's authenticated login identity. Never used for visitors.
_Avoid_: User account, profile

**Report**:
A complaint filed by an Actor against a Submission, with a reason.
_Avoid_: Complaint, flag, ticket

**Report Reason**:
The category of harm in a Report: Hate or racism, Gambling, Harassment, Spam, or Other.
_Avoid_: Type, category

**Report Status**:
Whether a Report is Open, Resolved, or Dismissed.
_Avoid_: State, outcome

**Ban**:
A restriction that stops an Actor from creating Public Submissions and hides their existing Public Submissions.
_Avoid_: Block, suspension

**Hidden**:
A Submission the Owner has excluded from the Collection and from its link. The site treats it as unavailable.
_Avoid_: Deleted, private
