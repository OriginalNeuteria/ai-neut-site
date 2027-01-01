# CAIQ-Lite style answers

These answers describe Charlie's Home Organizer as of January 1, 2027. They are an internal trust package. They are not a certification, and they do not claim SOC 2 or any other audit we have not completed.

Operator: Sareal618 LLC, Johns Creek, Georgia, USA.
Public site: https://www.sareal618.com/
App: https://app.sareal618.com/calendar
Security contact: mailto:support@sareal618.com
security.txt: https://www.sareal618.com/.well-known/security.txt

## Application and interface security

- The public website is static HTML hosted on GitHub Pages and served through Cloudflare.
- The app is served over HTTPS.
- We do not claim a completed third-party application security audit.

## Audit assurance and compliance

- SOC 2: not claimed. We have not completed a SOC 2 examination.
- ISO 27001: not claimed.
- Other certifications: none claimed.

## Business continuity and operational resilience

- Family plan and journal copies can live on the person's device and in that person's own Google Drive.
- Provider backups follow the provider's normal schedule.
- We do not claim a formal certified continuity program.

## Change control and configuration management

- Website changes go through the site repository and a pull request before they are published.
- App changes go through the app repository.

## Data security and information lifecycle

- Data in transit uses TLS.
- Tokens that we store are encrypted at rest.
- Household data is isolated so one household cannot read another household's server records.
- People stay signed in until they sign out. Sign-out ends the session.
- Messages read from Slack or Teams are kept at most 24 hours.
- Account deletion holds server data 30 days, then deletes it.

## Datacenter security

- We do not run our own datacenter.
- Cloudflare and Neon are our processors for hosting and the database.

## Encryption and key management

- Connections use TLS 1.2 or newer.
- Shared family items on our server are sealed on the device before they sync.
- We do not claim customer-managed keys.

## Governance and risk management

- Privacy questions: support@sareal618.com with "Privacy" in the subject.
- Vulnerability reports: the contact in security.txt.

## Human resources

- Access to production systems is limited to people who need it to run the service.

## Identity and access management

- Sign-in is with Google. Charlie's Home Organizer has no passwords of its own.
- Kids cannot connect outside assistants or pay.
- Sign-out ends sessions.

## Infrastructure and virtualization security

- Hosting is provided by Cloudflare. The database is provided by Neon.
- We rely on those providers' infrastructure controls.

## Interoperability and portability

- A person can save a copy of their data from Settings.
- Deletion is available in the app and by email.

## Mobile security

- Android and the web app are the current phone and browser surfaces described on the public site.
- Device tokens used for reminders stay limited to that purpose.

## Security incident management

- See docs/trust/incident-response.md.
- If a breach puts people at real risk, we notify affected people and the regulators the law requires, including within 72 hours under the GDPR where that law applies.

## Supply chain management

- Processors currently named in the Privacy Policy include Cloudflare, Neon, Google, and payment processors when payments are used.
- Spoken commands to Milo may be sent to xAI to understand them.
- Slack, Microsoft Teams and GroupMe message content is never sent to any AI model.

## Threat and vulnerability management

- Report a vulnerability to the contact in https://www.sareal618.com/.well-known/security.txt.
- We do not claim a paid bug-bounty program.
