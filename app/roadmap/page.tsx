"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Week = {
  number: number;
  dates: string;
  title: string;
  phase: "SOC" | "GRC" | "Integration";
  topics: string[];
  documentation: string;
  project: string;
};

type Progress = {
  completed_topics: string[];
  documentation_completed: boolean;
  project_completed: boolean;
  notes: string;
  resources: string;
  evidence: string;
};

const weeks: Week[] = [
  {
    number: 1,
    dates: "1–7 January",
    title: "Introduction to SOC",
    phase: "SOC",
    topics: [
      "What is a Security Operations Center (SOC)?",
      "Purpose and architecture of SOC",
      "SOC Analyst L1, L2 and L3",
      "SOC team structure and responsibilities",
      "Security monitoring",
      "Security events vs security incidents",
      "Alert lifecycle",
      "Incident classification",
      "Severity and priority",
      "SOC analyst responsibilities",
      "Shift handover and escalation",
      "SOC tools overview",
    ],
    documentation: "SOC Operations Handbook",
    project:
      "Design an end-to-end SOC workflow showing alert detection, investigation, escalation and closure.",
  },
  {
    number: 2,
    dates: "8–14 January",
    title: "Networking for SOC Analysts",
    phase: "SOC",
    topics: [
      "TCP/IP fundamentals",
      "OSI model",
      "IP addressing and subnet basics",
      "Public and private IP addresses",
      "MAC addresses",
      "DNS, DHCP and ARP",
      "HTTP and HTTPS",
      "SSL/TLS",
      "TCP vs UDP",
      "Common ports and protocols",
      "SSH, FTP, SMTP and DNS",
      "Firewall fundamentals",
      "IDS and IPS",
      "VPN, proxy and NAT",
      "Basic network traffic analysis",
    ],
    documentation: "Network Security Investigation Handbook",
    project:
      "Analyse sample network traffic and document suspicious connections, IP addresses, ports and protocols.",
  },
  {
    number: 3,
    dates: "15–21 January",
    title: "Windows Operating System for SOC",
    phase: "SOC",
    topics: [
      "Windows architecture",
      "Users and groups",
      "Local and administrator accounts",
      "User authentication",
      "Processes and services",
      "Task Manager",
      "Windows Event Viewer",
      "Windows Security, System and Application logs",
      "Windows Defender",
      "Windows Firewall",
      "Successful and failed login events",
      "Windows security monitoring",
    ],
    documentation: "Windows Security Investigation Handbook",
    project:
      "Investigate Windows Event Viewer logs and prepare a report on suspicious login activity.",
  },
  {
    number: 4,
    dates: "22–28 January",
    title: "Linux for SOC",
    phase: "SOC",
    topics: [
      "Linux fundamentals and file system",
      "Users and groups",
      "File permissions",
      "chmod, chown and sudo",
      "Linux processes and services",
      "ps, top and kill",
      "Authentication logs",
      "System logs",
      "/var/log",
      "auth.log and syslog",
      "SSH login activity",
      "Failed login attempts",
      "Basic Linux security monitoring",
    ],
    documentation: "Linux Security Investigation Handbook",
    project:
      "Investigate sample Linux authentication logs and identify suspicious login attempts.",
  },
  {
    number: 5,
    dates: "29 January – 4 February",
    title: "Security Log Analysis",
    phase: "SOC",
    topics: [
      "Security logs and their importance",
      "Log sources",
      "Windows, Linux and firewall logs",
      "DNS and authentication logs",
      "Application logs",
      "Timestamp analysis",
      "Source and destination IP addresses",
      "User activity analysis",
      "Failed login patterns",
      "Log correlation",
      "Identifying suspicious activity",
      "Basic investigation methodology",
    ],
    documentation: "Security Log Analysis Workbook",
    project:
      "Analyse sample security logs and prepare a professional investigation report.",
  },
  {
    number: 6,
    dates: "5–11 February",
    title: "SIEM Fundamentals",
    phase: "SOC",
    topics: [
      "What is SIEM?",
      "Why organizations use SIEM",
      "SIEM architecture",
      "Log collection and ingestion",
      "Data normalization",
      "Log correlation",
      "Detection rules",
      "Security alerts",
      "Dashboards and monitoring",
      "SIEM investigation workflow",
      "Common SIEM use cases",
      "SIEM vs EDR vs XDR",
      "Introduction to Splunk, Microsoft Sentinel and Wazuh",
    ],
    documentation: "SIEM Fundamentals Handbook",
    project:
      "Design a SIEM architecture for a fictional organization, including log sources, alerts and monitoring workflow.",
  },
  {
    number: 7,
    dates: "12–18 February",
    title: "Splunk Fundamentals",
    phase: "SOC",
    topics: [
      "Introduction to Splunk",
      "Splunk architecture",
      "Search interface",
      "Events and fields",
      "Indexes, sources and source types",
      "Time range selection",
      "Basic searches",
      "Search filters",
      "Search Processing Language (SPL)",
      "Authentication log searches",
      "Failed login investigation",
      "IP address searches",
      "Filtering and interpreting events",
    ],
    documentation: "Splunk Search and Investigation Workbook",
    project:
      "Perform basic Splunk searches using practice data and identify suspicious login patterns.",
  },
  {
    number: 8,
    dates: "19–25 February",
    title: "Splunk Dashboards and Alerts",
    phase: "SOC",
    topics: [
      "Splunk dashboards",
      "Reports and visualizations",
      "Saved searches",
      "Alert configuration",
      "Alert conditions",
      "Threshold-based alerts",
      "Failed login monitoring",
      "Suspicious login detection",
      "Multiple failed login attempts",
      "Basic correlation searches",
      "SOC monitoring use cases",
      "Dashboard interpretation",
    ],
    documentation: "Splunk Monitoring Guide",
    project:
      "Build a basic SOC monitoring dashboard using available practice data and document three detection use cases.",
  },
  {
    number: 9,
    dates: "26 February – 4 March",
    title: "Microsoft Sentinel Fundamentals",
    phase: "SOC",
    topics: [
      "Introduction to Microsoft Sentinel",
      "SIEM and SOAR",
      "Azure fundamentals",
      "Sentinel architecture",
      "Log Analytics workspace",
      "Data connectors and ingestion",
      "Data sources",
      "Analytics rules",
      "Incidents and workbooks",
      "Hunting and dashboards",
      "Incident investigation",
      "Microsoft Defender integration concepts",
    ],
    documentation: "Microsoft Sentinel Fundamentals Handbook",
    project:
      "Create a Microsoft Sentinel architecture and setup walkthrough using available learning resources or a practice environment.",
  },
  {
    number: 10,
    dates: "5–11 March",
    title: "KQL Fundamentals",
    phase: "SOC",
    topics: [
      "Introduction to Kusto Query Language",
      "Why SOC analysts use KQL",
      "Tables and columns",
      "Search and where",
      "project and extend",
      "summarize and count",
      "sort and order by",
      "take and distinct",
      "Basic filtering",
      "Time-based queries",
      "Failed login searches",
      "Suspicious activity filtering",
      "Basic aggregation",
    ],
    documentation: "KQL Query Handbook",
    project:
      "Write and explain 15–20 beginner KQL queries using sample security data.",
  },
  {
    number: 11,
    dates: "12–18 March",
    title: "Alert Triage and Investigation",
    phase: "SOC",
    topics: [
      "Alert triage",
      "Alert prioritization and severity",
      "True positive and false positive",
      "False negative and benign positive",
      "Investigation workflow",
      "User verification",
      "IP and host investigation",
      "Event correlation",
      "Escalation criteria",
      "Investigation documentation",
      "Alert closure",
    ],
    documentation: "SOC Alert Triage Playbook",
    project:
      "Investigate 15 sample alerts and classify each by severity, findings and recommended action.",
  },
  {
    number: 12,
    dates: "19–25 March",
    title: "Authentication Attacks",
    phase: "SOC",
    topics: [
      "Authentication mechanisms",
      "Password attacks",
      "Brute-force attacks",
      "Password spraying",
      "Credential stuffing",
      "Account takeover",
      "Suspicious login activity",
      "Impossible travel",
      "Unusual login locations",
      "Privilege escalation",
      "Account lockout",
      "MFA fatigue",
      "Authentication log investigation",
    ],
    documentation: "Authentication Attack Investigation Guide",
    project:
      "Investigate a simulated account compromise and prepare an incident report.",
  },
  {
    number: 13,
    dates: "26 March – 1 April",
    title: "Phishing Investigation",
    phase: "SOC",
    topics: [
      "Phishing and spear phishing",
      "Whaling",
      "Email spoofing",
      "Email headers",
      "Sender verification",
      "SPF, DKIM and DMARC",
      "Malicious links and attachments",
      "URL analysis",
      "Domain reputation",
      "Email security gateways",
      "Phishing indicators",
      "Incident escalation",
    ],
    documentation: "Phishing Investigation Handbook",
    project:
      "Investigate a simulated phishing email and prepare a professional phishing analysis report.",
  },
  {
    number: 14,
    dates: "2–8 April",
    title: "Malware and Ransomware Investigation",
    phase: "SOC",
    topics: [
      "Malware fundamentals",
      "Virus, worm and Trojan",
      "Spyware and rootkits",
      "Ransomware",
      "Fileless malware",
      "Suspicious processes",
      "Persistence mechanisms",
      "Indicators of Compromise (IOCs)",
      "Hash values",
      "Malware detection",
      "Endpoint security",
      "Antivirus",
      "Safe malware analysis concepts",
      "Incident escalation",
    ],
    documentation: "Malware Investigation Handbook",
    project:
      "Analyse a simulated malware incident using safe reports and indicators. Never execute unknown malware.",
  },
  {
    number: 15,
    dates: "9–15 April",
    title: "EDR and XDR",
    phase: "SOC",
    topics: [
      "Endpoint security",
      "EDR fundamentals",
      "XDR fundamentals",
      "EDR vs antivirus",
      "Endpoint telemetry",
      "Process and file activity",
      "Registry activity",
      "Suspicious command execution",
      "Endpoint alerts",
      "Threat containment",
      "Microsoft Defender for Endpoint",
      "CrowdStrike Falcon concepts",
      "Endpoint investigation workflow",
    ],
    documentation: "EDR/XDR Fundamentals Handbook",
    project:
      "Investigate a simulated endpoint security alert and prepare an endpoint investigation report.",
  },
  {
    number: 16,
    dates: "16–22 April",
    title: "Network Security Monitoring",
    phase: "SOC",
    topics: [
      "Network security monitoring",
      "Firewall logs",
      "IDS and IPS",
      "DNS monitoring",
      "Suspicious IP addresses",
      "Port scanning indicators",
      "Unusual outbound traffic",
      "Network anomalies",
      "Command and control concepts",
      "Data exfiltration indicators",
      "Traffic analysis",
      "Network intrusion detection",
      "Firewall rule review",
      "Network incident escalation",
    ],
    documentation: "Network Threat Investigation Workbook",
    project:
      "Investigate a simulated network intrusion using sample logs and prepare an incident report.",
  },
  {
    number: 17,
    dates: "23–29 April",
    title: "MITRE ATT&CK and Threat Intelligence",
    phase: "SOC",
    topics: [
      "Threat intelligence fundamentals",
      "Threat actors",
      "Indicators of Compromise and Attack",
      "Tactics, Techniques and Procedures",
      "MITRE ATT&CK framework",
      "Enterprise ATT&CK matrix",
      "Initial access",
      "Execution and persistence",
      "Privilege escalation",
      "Defense evasion",
      "Credential access",
      "Discovery and lateral movement",
      "Exfiltration",
      "Threat intelligence feeds",
      "IOC enrichment",
    ],
    documentation: "MITRE ATT&CK and Threat Intelligence Handbook",
    project:
      "Map a simulated cyberattack to the MITRE ATT&CK framework.",
  },
  {
    number: 18,
    dates: "30 April – 6 May",
    title: "Vulnerability Management",
    phase: "SOC",
    topics: [
      "Vulnerability fundamentals",
      "Vulnerability vs threat",
      "Vulnerability assessment",
      "Vulnerability scanning concepts",
      "CVE and CVSS",
      "Vulnerability severity",
      "Critical, High, Medium and Low ratings",
      "Exploitation risk",
      "Asset criticality",
      "Patch management",
      "Remediation",
      "Risk prioritization",
      "Vulnerability reporting",
      "Remediation tracking",
    ],
    documentation: "Vulnerability Management Handbook",
    project:
      "Prepare a vulnerability assessment report using sample findings for a fictional organization.",
  },
  {
    number: 19,
    dates: "7–13 May",
    title: "Incident Response",
    phase: "SOC",
    topics: [
      "Incident response fundamentals",
      "NIST incident response guidance",
      "Preparation",
      "Detection and analysis",
      "Containment",
      "Eradication",
      "Recovery",
      "Lessons learned",
      "Incident classification and severity",
      "Evidence preservation",
      "Escalation",
      "Communication",
      "Incident reporting",
      "Post-incident review",
    ],
    documentation: "Incident Response Playbook",
    project:
      "Create an incident response playbook for a ransomware or account compromise scenario.",
  },
  {
    number: 20,
    dates: "14–20 May",
    title: "Threat Hunting and Detection Engineering",
    phase: "SOC",
    topics: [
      "Threat hunting fundamentals",
      "Reactive vs proactive security",
      "Threat hunting hypotheses",
      "Log-based hunting",
      "IOC-based hunting",
      "Detection rules",
      "Correlation rules",
      "Detection logic",
      "MITRE ATT&CK mapping",
      "False-positive reduction",
      "Detection gaps",
      "Security use cases",
      "Basic detection engineering",
    ],
    documentation: "Threat Hunting and Detection Handbook",
    project:
      "Create five detection use cases with objectives, data sources, detection logic and investigation steps.",
  },
  {
    number: 21,
    dates: "21–27 May",
    title: "Cloud Security Monitoring",
    phase: "SOC",
    topics: [
      "Cloud computing fundamentals",
      "IaaS, PaaS and SaaS",
      "Shared responsibility model",
      "AWS and Azure fundamentals",
      "Cloud identity",
      "Microsoft Entra ID",
      "Cloud access management",
      "Cloud security logs",
      "Cloud monitoring",
      "Suspicious cloud logins",
      "Privileged account monitoring",
      "Cloud misconfiguration concepts",
      "Cloud incident investigation",
    ],
    documentation: "Cloud Security Monitoring Handbook",
    project:
      "Prepare a cloud security monitoring report for a simulated Azure or AWS environment.",
  },
  {
    number: 22,
    dates: "28 May – 3 June",
    title: "SOC Ticketing and Reporting",
    phase: "SOC",
    topics: [
      "SOC ticket lifecycle",
      "Incident tickets",
      "Ticket prioritization",
      "ServiceNow fundamentals",
      "Jira fundamentals",
      "Incident documentation",
      "Evidence attachment",
      "Service Level Agreements (SLAs)",
      "Mean Time to Detect (MTTD)",
      "Mean Time to Respond/Recover (MTTR)",
      "Escalation",
      "Shift handover",
      "Analyst communication",
      "Incident closure",
      "SOC metrics and reporting",
    ],
    documentation: "SOC Ticketing and Shift Handover Handbook",
    project:
      "Create five sample SOC tickets and a professional shift handover report.",
  },
  {
    number: 23,
    dates: "4–10 June",
    title: "Practical SOC Simulations",
    phase: "SOC",
    topics: [
      "SOC investigation workflow",
      "Multiple security alerts",
      "Alert prioritization",
      "Authentication investigation",
      "Phishing investigation",
      "Endpoint investigation",
      "Network investigation",
      "SIEM searches",
      "Incident severity",
      "Evidence collection",
      "Escalation decisions",
      "Investigation reports",
      "False-positive identification",
      "SOC analyst communication",
    ],
    documentation: "SOC Investigation Workbook",
    project:
      "Complete a simulated SOC L1 shift involving multiple alerts and produce investigation reports for important cases.",
  },
  {
    number: 24,
    dates: "11–17 June",
    title: "SOC Capstone Project",
    phase: "SOC",
    topics: [
      "SOC operations",
      "SIEM monitoring",
      "Log analysis",
      "Alert triage",
      "Incident investigation",
      "Threat intelligence",
      "Incident response",
      "Escalation",
      "Reporting",
      "SOC metrics",
      "Analyst responsibilities",
      "SOC L1 interview preparation",
    ],
    documentation: "Complete SOC Operations Portfolio",
    project:
      "End-to-end SOC Analyst L1 Simulation: fictional organization, SOC environment, SIEM architecture, log source inventory, alert monitoring, five to ten alert investigations, authentication incident, phishing investigation, endpoint investigation, network investigation, severity classification, evidence, incident response recommendations, SOC tickets, shift handover and final investigation summary.",
  },
  {
    number: 25,
    dates: "18–24 June",
    title: "Introduction to GRC",
    phase: "GRC",
    topics: [
      "Governance, Risk and Compliance",
      "Governance vs risk vs compliance",
      "Information Security Governance",
      "GRC roles and responsibilities",
      "GRC Analyst responsibilities",
      "Policies, standards and procedures",
      "Risk ownership",
      "Compliance requirements",
      "Control environment",
      "Risk-based approach",
      "Three Lines Model",
      "GRC lifecycle",
      "Relationship between SOC and GRC",
      "Security operations reporting to GRC",
    ],
    documentation: "GRC Fundamentals Handbook",
    project:
      "Create a GRC structure for a fictional organization showing governance roles, risk ownership, compliance responsibilities and reporting.",
  },
  {
    number: 26,
    dates: "25 June – 1 July",
    title: "Information Security Risk Management",
    phase: "GRC",
    topics: [
      "Information security risk",
      "Risk management process",
      "Risk identification",
      "Risk analysis and evaluation",
      "Risk assessment",
      "Risk matrix",
      "Likelihood and impact",
      "Risk scoring",
      "Inherent and residual risk",
      "Risk appetite and tolerance",
      "Risk acceptance",
      "Risk mitigation",
      "Risk transfer",
      "Risk avoidance",
      "Risk monitoring",
      "Risk ownership",
      "Risk treatment plans",
    ],
    documentation: "Information Security Risk Management Handbook",
    project:
      "Create a Risk Register containing at least 15 risks for a fictional organization.",
  },
  {
    number: 27,
    dates: "2–8 July",
    title: "ISO/IEC 27001 Fundamentals",
    phase: "GRC",
    topics: [
      "ISO/IEC 27001 overview",
      "Information Security Management System (ISMS)",
      "ISO 27001 structure",
      "Clauses 4–10",
      "Organizational context",
      "Interested parties",
      "ISMS scope",
      "Leadership",
      "Information security policy",
      "Planning and risk assessment",
      "Risk treatment",
      "Support and operation",
      "Performance evaluation",
      "Continual improvement",
      "Annex A controls",
      "Statement of Applicability",
      "Internal audit",
      "Management review",
      "Corrective action",
    ],
    documentation: "ISO 27001 Fundamentals Handbook",
    project: "Build a Mini ISMS for a fictional organization.",
  },
  {
    number: 28,
    dates: "9–15 July",
    title: "ISO 27001 Annex A and Security Controls",
    phase: "GRC",
    topics: [
      "ISO 27001:2022 Annex A",
      "Organizational controls",
      "People controls",
      "Physical controls",
      "Technological controls",
      "Control objectives",
      "Control implementation",
      "Control owners",
      "Control evidence",
      "Control mapping",
      "Statement of Applicability",
      "Applicable vs non-applicable controls",
      "Control justification",
      "Control effectiveness",
      "Security control register",
    ],
    documentation: "ISO 27001 Annex A Control Register",
    project:
      "Create an Annex A control register and Statement of Applicability for a fictional organization.",
  },
  {
    number: 29,
    dates: "16–22 July",
    title: "Security Policies and Procedures",
    phase: "GRC",
    topics: [
      "Policy vs standard vs procedure vs guideline",
      "Information Security Policy",
      "Password Policy",
      "Access Control Policy",
      "Acceptable Use Policy",
      "Remote Work Policy",
      "BYOD Policy",
      "Email Security Policy",
      "Data Classification Policy",
      "Backup Policy",
      "Incident Response Policy",
      "Vendor Security Policy",
      "Policy ownership and approval",
      "Version control",
      "Policy review",
      "Policy exceptions",
      "Policy communication",
    ],
    documentation: "Information Security Policy Pack",
    project:
      "Create five professional security policies for a fictional organization.",
  },
  {
    number: 30,
    dates: "23–29 July",
    title: "Internal Audit Fundamentals",
    phase: "GRC",
    topics: [
      "Audit fundamentals",
      "Internal and external audits",
      "First-party, second-party and third-party audits",
      "Audit objectives, scope and criteria",
      "Audit planning",
      "Audit checklists",
      "Audit evidence",
      "Objective evidence",
      "Audit sampling",
      "Audit interviews",
      "Conformity and non-conformity",
      "Major and minor findings",
      "Observations",
      "Root cause analysis",
      "Corrective and Preventive Action (CAPA)",
      "Audit reporting",
    ],
    documentation: "Internal Audit Handbook",
    project:
      "Conduct a mock information security audit using an audit checklist and sample evidence.",
  },
  {
    number: 31,
    dates: "30 July – 5 August",
    title: "Digital Personal Data Protection Act",
    phase: "GRC",
    topics: [
      "DPDP Act overview",
      "Personal data",
      "Data Principal",
      "Data Fiduciary",
      "Data Processor",
      "Consent and notice",
      "Legitimate uses",
      "Data Principal rights and duties",
      "Children's data",
      "Significant Data Fiduciary",
      "Data Protection Officer",
      "Personal data breaches",
      "Data retention and erasure",
      "Cross-border data processing",
      "Compliance obligations",
      "Penalties",
      "Privacy governance",
    ],
    documentation: "DPDP Compliance Handbook",
    project:
      "Perform a basic DPDP compliance assessment for a fictional company, using the applicable legal requirements.",
  },
  {
    number: 32,
    dates: "6–12 August",
    title: "RBI Cybersecurity and IT Governance",
    phase: "GRC",
    topics: [
      "RBI cybersecurity requirements",
      "Information security governance",
      "IT governance",
      "IT risk management",
      "Cybersecurity controls",
      "Access control",
      "Incident management and reporting",
      "Vendor and third-party risk",
      "Business continuity",
      "Disaster recovery",
      "Security monitoring",
      "Vulnerability management",
      "Audit requirements",
      "Senior management responsibilities",
    ],
    documentation: "RBI Cybersecurity Compliance Checklist",
    project:
      "Conduct a fictional RBI cybersecurity gap assessment.",
  },
  {
    number: 33,
    dates: "13–19 August",
    title: "SEBI Cybersecurity and Cyber Resilience Framework",
    phase: "GRC",
    topics: [
      "SEBI CSCRF overview",
      "Applicability",
      "Governance",
      "Cybersecurity roles",
      "Asset management",
      "Risk assessment",
      "Access control",
      "Data protection",
      "Security monitoring",
      "Vulnerability management",
      "Incident detection and response",
      "Business continuity and disaster recovery",
      "Third-party risk",
      "Cyber resilience",
      "Compliance monitoring",
      "Reporting requirements",
    ],
    documentation: "SEBI CSCRF Compliance Checklist",
    project:
      "Perform a SEBI CSCRF gap analysis for a fictional regulated organization.",
  },
  {
    number: 34,
    dates: "20–26 August",
    title: "NIST Cybersecurity Framework 2.0",
    phase: "GRC",
    topics: [
      "NIST CSF overview",
      "CSF Core",
      "Govern",
      "Identify",
      "Protect",
      "Detect",
      "Respond",
      "Recover",
      "Categories and subcategories",
      "Organizational profiles",
      "Current and target profiles",
      "CSF Tiers",
      "Framework mapping",
      "Implementation examples",
      "NIST CSF vs ISO 27001",
    ],
    documentation: "NIST CSF Mapping Handbook",
    project:
      "Map a fictional organization's security controls to NIST CSF 2.0.",
  },
  {
    number: 35,
    dates: "27 August – 2 September",
    title: "Information Asset Management",
    phase: "GRC",
    topics: [
      "Information assets",
      "Asset inventory",
      "Asset identification",
      "Asset classification",
      "Asset owners and custodians",
      "Asset criticality",
      "Information lifecycle",
      "Data classification and labelling",
      "Data handling",
      "Data retention",
      "Secure disposal",
      "Media handling",
      "Asset transfer and return",
      "Acceptable use of assets",
    ],
    documentation: "Information Asset Management Handbook",
    project: "Build a complete Information Asset Register.",
  },
  {
    number: 36,
    dates: "3–9 September",
    title: "End-to-End Risk Assessment",
    phase: "GRC",
    topics: [
      "Risk assessment scope",
      "Asset identification",
      "Threat identification",
      "Vulnerability identification",
      "Existing controls",
      "Likelihood and impact",
      "Risk scoring",
      "Risk matrix",
      "Inherent risk",
      "Control effectiveness",
      "Residual risk",
      "Risk treatment",
      "Risk ownership",
      "Target dates",
      "Risk acceptance",
      "Risk reporting",
    ],
    documentation: "Information Security Risk Assessment Report",
    project:
      "Complete an end-to-end risk assessment for a fictional organization.",
  },
  {
    number: 37,
    dates: "10–16 September",
    title: "Vendor Risk Management",
    phase: "GRC",
    topics: [
      "Third-party risk",
      "Vendor lifecycle",
      "Vendor classification",
      "Critical vendors",
      "Due diligence",
      "Vendor security questionnaires",
      "Vendor risk assessment",
      "Security requirements",
      "Service Level Agreement (SLA)",
      "Non-Disclosure Agreement (NDA)",
      "Data Processing Agreement (DPA)",
      "Evidence collection",
      "Vendor risk rating",
      "Remediation",
      "Continuous monitoring",
      "Vendor review and offboarding",
      "Fourth-party risk",
    ],
    documentation: "Third-Party Risk Management Handbook",
    project:
      "Conduct a Vendor Risk Assessment for a fictional cloud or SaaS provider.",
  },
  {
    number: 38,
    dates: "17–23 September",
    title: "ISO 27001 Gap Analysis",
    phase: "GRC",
    topics: [
      "Gap analysis fundamentals",
      "Assessment scope",
      "ISO 27001 clause review",
      "Annex A review",
      "Evidence requirements",
      "Document review",
      "Interviews",
      "Compliance status",
      "Compliant, partially compliant and non-compliant",
      "Findings",
      "Gap identification",
      "Recommendations",
      "Corrective action plan",
      "Priority and ownership",
      "Target dates",
      "Readiness assessment",
    ],
    documentation: "ISO 27001 Gap Analysis Report",
    project:
      "Perform a complete ISO 27001 gap assessment for a fictional company.",
  },
  {
    number: 39,
    dates: "24–30 September",
    title: "Internal Audit Practical",
    phase: "GRC",
    topics: [
      "Audit program",
      "Audit planning and scope",
      "Audit criteria",
      "Audit checklist",
      "Opening meeting",
      "Interview techniques",
      "Evidence collection",
      "Document sampling",
      "Control testing",
      "Audit findings",
      "Non-conformity reports",
      "Root cause analysis",
      "Corrective action",
      "CAPA tracking",
      "Closing meeting",
      "Final audit report",
      "Follow-up audit",
    ],
    documentation: "Complete Internal Audit Report",
    project: "Conduct an end-to-end mock ISO 27001 internal audit.",
  },
  {
    number: 40,
    dates: "1–7 October",
    title: "Incident Management and Business Continuity",
    phase: "GRC",
    topics: [
      "Security events vs incidents",
      "Incident classification and severity",
      "Incident response lifecycle",
      "Preparation",
      "Detection and analysis",
      "Containment",
      "Eradication",
      "Recovery",
      "Lessons learned",
      "Incident escalation",
      "Incident reporting and registers",
      "Business continuity",
      "Business Continuity Plan (BCP)",
      "Disaster Recovery Plan (DRP)",
      "Recovery Time Objective (RTO)",
      "Recovery Point Objective (RPO)",
      "Business Impact Analysis (BIA)",
      "Crisis management",
    ],
    documentation: "Incident Register and Business Continuity Handbook",
    project:
      "Create an incident response and business continuity scenario for a ransomware incident.",
  },
  {
    number: 41,
    dates: "8–14 October",
    title: "Control Testing and Compliance Monitoring",
    phase: "GRC",
    topics: [
      "Control design",
      "Control implementation",
      "Control effectiveness",
      "Design effectiveness",
      "Operating effectiveness",
      "Control testing",
      "Test procedures",
      "Sample selection",
      "Evidence collection and validation",
      "Control owners and frequency",
      "Control deficiencies",
      "Remediation",
      "Compliance monitoring",
      "Compliance trackers",
      "Exceptions and issue tracking",
      "Management reporting",
      "Key Risk Indicators (KRIs)",
      "Key Performance Indicators (KPIs)",
    ],
    documentation: "Control Testing Workbook",
    project:
      "Test 10–15 information security controls and document the results.",
  },
  {
    number: 42,
    dates: "15–21 October",
    title: "IT General Controls (ITGC)",
    phase: "GRC",
    topics: [
      "ITGC fundamentals",
      "Access management",
      "User provisioning",
      "User de-provisioning",
      "Privileged access",
      "Access reviews",
      "Password management",
      "Change management",
      "Change approval",
      "Change testing",
      "Change implementation",
      "IT operations",
      "Backup monitoring",
      "Job scheduling",
      "Incident management",
      "ITGC evidence",
      "ITGC testing",
      "Audit findings",
    ],
    documentation: "ITGC Assessment Workbook",
    project:
      "Perform an ITGC assessment covering access management, change management and IT operations.",
  },
  {
    number: 43,
    dates: "22–28 October",
    title: "SOC 2 Fundamentals",
    phase: "GRC",
    topics: [
      "What is SOC 2?",
      "SOC 2 purpose",
      "AICPA overview",
      "Trust Services Criteria",
      "Security",
      "Availability",
      "Processing Integrity",
      "Confidentiality",
      "Privacy",
      "SOC 2 Type I and Type II",
      "Control environment",
      "Control evidence",
      "Audit period",
      "Auditor responsibilities",
      "Readiness assessment",
      "Common SOC 2 controls",
      "SOC 2 vs ISO 27001",
    ],
    documentation: "SOC 2 Fundamentals Handbook",
    project:
      "Perform a SOC 2 readiness assessment for a fictional SaaS company.",
  },
  {
    number: 44,
    dates: "29 October – 4 November",
    title: "Security Assurance and Audit Reporting",
    phase: "GRC",
    topics: [
      "Security assurance",
      "Audit evidence",
      "Evidence collection and validation",
      "Evidence retention",
      "Control documentation",
      "Audit workpapers",
      "Audit trails",
      "Audit findings",
      "Risk-based audit approach",
      "Management reporting",
      "Audit recommendations",
      "Corrective action tracking",
      "Compliance reporting",
      "Stakeholder communication",
      "Audit closure",
    ],
    documentation: "Security Assurance and Audit Reporting Handbook",
    project:
      "Prepare a complete security assurance report using fictional organizational evidence and control findings.",
  },
  {
    number: 45,
    dates: "5–11 November",
    title: "SOC-to-GRC Incident Governance",
    phase: "Integration",
    topics: [
      "SOC incident reporting to GRC",
      "Incident classification",
      "Incident severity and business impact",
      "Risk identification from incidents",
      "Incident escalation and ownership",
      "Root cause analysis",
      "Corrective action tracking",
      "Security control failures",
      "Compliance implications",
      "Incident evidence",
      "Management reporting",
      "Lessons learned",
    ],
    documentation: "SOC-to-GRC Incident Governance Handbook",
    project:
      "Take a simulated ransomware incident from SOC detection through GRC risk assessment, control review, corrective action and management reporting.",
  },
  {
    number: 46,
    dates: "12–18 November",
    title: "Advanced SOC Investigation Practice",
    phase: "Integration",
    topics: [
      "Multiple alert investigation",
      "Correlation of Windows and network logs",
      "Authentication anomalies",
      "Phishing and endpoint alerts",
      "SIEM investigation workflow",
      "Detection gaps",
      "False-positive reduction",
      "MITRE ATT&CK mapping",
      "Incident escalation",
      "Investigation quality",
      "Evidence documentation",
    ],
    documentation: "Advanced SOC Investigation Workbook",
    project:
      "Complete five interconnected SOC investigations and prepare a consolidated investigation report.",
  },
  {
    number: 47,
    dates: "19–25 November",
    title: "SIEM and Security Monitoring Assessment",
    phase: "Integration",
    topics: [
      "SIEM monitoring architecture",
      "Log source coverage",
      "Data ingestion issues",
      "Detection rule coverage",
      "Alert quality",
      "Monitoring gaps",
      "SOC metrics",
      "Incident response effectiveness",
      "SIEM dashboards",
      "Security monitoring controls",
      "SOC reporting",
    ],
    documentation: "SIEM Assessment Report",
    project:
      "Assess the SIEM monitoring environment of a fictional organization, identify gaps and recommend improvements.",
  },
  {
    number: 48,
    dates: "26 November – 2 December",
    title: "Practical GRC Assessment",
    phase: "Integration",
    topics: [
      "Risk assessment review",
      "ISO 27001 control review",
      "Policy compliance",
      "Evidence verification",
      "Audit testing",
      "ITGC assessment",
      "Vendor risk review",
      "Compliance gaps",
      "Risk treatment recommendations",
      "Corrective action tracking",
      "Management reporting",
    ],
    documentation: "Practical GRC Assessment Workbook",
    project:
      "Perform a complete mock GRC assessment for a fictional organization and present the findings.",
  },
  {
    number: 49,
    dates: "3–9 December",
    title: "Integrated Cybersecurity Capstone",
    phase: "Integration",
    topics: [
      "SOC monitoring",
      "SIEM alerts",
      "Incident investigation",
      "Incident response",
      "Risk assessment",
      "ISO 27001 controls",
      "Security policies",
      "Audit evidence",
      "Control testing",
      "Compliance mapping",
      "Corrective actions",
      "Management reporting",
    ],
    documentation: "Complete Cybersecurity Governance and Operations Report",
    project:
      "Integrated SOC + GRC Capstone: company overview, SOC architecture, log source inventory, SIEM monitoring workflow, alert investigation reports, incident response procedure, information asset register, risk register, ISO 27001 control mapping, security policies, audit checklist, control testing, compliance assessment, corrective action plan and management summary.",
  },
  {
    number: 50,
    dates: "10–16 December",
    title: "Resume, LinkedIn and Portfolio Preparation",
    phase: "Integration",
    topics: [
      "SOC Analyst resume",
      "GRC Analyst resume",
      "ATS optimization",
      "LinkedIn profile improvement",
      "GitHub organization",
      "Portfolio website updates",
      "Project descriptions",
      "Technical skills presentation",
      "Documentation presentation",
      "Internship experience presentation",
      "Professional email writing",
      "Recruiter outreach",
    ],
    documentation: "Final SOC + GRC Career Portfolio",
    project:
      "Prepare two targeted resumes, one SOC-focused and one GRC-focused, and update GitHub and your portfolio website.",
  },
  {
    number: 51,
    dates: "17–23 December",
    title: "Technical and HR Interview Preparation",
    phase: "Integration",
    topics: [
      "SOC Analyst L1 interview questions",
      "SIEM interview questions",
      "Splunk interview questions",
      "Microsoft Sentinel interview questions",
      "KQL fundamentals",
      "Networking questions",
      "Windows and Linux questions",
      "Incident response scenarios",
      "GRC interview questions",
      "ISO 27001 questions",
      "Risk management questions",
      "Audit and compliance questions",
      "DPDP Act questions",
      "ITGC and SOC 2 questions",
      "HR interview questions",
      "Self-introduction",
      "Explaining projects confidently",
    ],
    documentation: "SOC + GRC Interview Preparation Handbook",
    project:
      "Complete two mock interviews, one SOC and one GRC, and document feedback and improvements.",
  },
  {
    number: 52,
    dates: "24–30 December",
    title: "Job Application and Career Launch",
    phase: "Integration",
    topics: [
      "Job role research",
      "SOC Analyst L1 requirements",
      "GRC Analyst requirements",
      "Information Security Analyst roles",
      "IT Risk Associate roles",
      "IT Audit Associate roles",
      "Internship opportunities",
      "Job application strategy",
      "Recruiter communication",
      "Interview follow-ups",
      "Salary discussions",
      "Offer evaluation",
      "Career development planning",
    ],
    documentation: "Cybersecurity Job Application Tracker",
    project:
      "Create your 2028 job application plan with a shortlist of companies, suitable roles, application links and progress tracking.",
  },
];

export default function GRCSOCPage() {
  const router = useRouter();
  const supabase = createClient();

  const [progress, setProgress] = useState<Record<number, Progress>>({});
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
  const [loading, setLoading] = useState(true);
  const [savingWeek, setSavingWeek] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProgress() {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("grc_soc_progress")
        .select("*")
        .eq("user_id", user.id);

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      const loaded: Record<number, Progress> = {};

      (data || []).forEach((item) => {
        loaded[item.week_number] = {
          completed_topics: item.completed_topics || [],
          documentation_completed: item.documentation_completed,
          project_completed: item.project_completed,
          notes: item.notes || "",
          resources: item.resources || "",
          evidence: item.evidence || "",
        };
      });

      setProgress(loaded);
      setLoading(false);
    }

    loadProgress();
  }, [router]);

  const getWeekProgress = (week: Week) => {
    const item = progress[week.number];

    if (!item) return 0;

    const total = week.topics.length + 2;
    const completed =
      item.completed_topics.length +
      Number(item.documentation_completed) +
      Number(item.project_completed);

    return Math.round((completed / total) * 100);
  };

  const isWeekComplete = (week: Week) => {
    return getWeekProgress(week) === 100;
  };

  const overallCompleted = weeks.filter(isWeekComplete).length;

  const overallPercentage = Math.round(
    (overallCompleted / weeks.length) * 100
  );

  const saveProgress = async (
    weekNumber: number,
    updates: Partial<Progress>
  ) => {
    const current = progress[weekNumber] || {
      completed_topics: [],
      documentation_completed: false,
      project_completed: false,
      notes: "",
      resources: "",
      evidence: "",
    };

    const updated = { ...current, ...updates };

    setProgress((previous) => ({
      ...previous,
      [weekNumber]: updated,
    }));

    setSavingWeek(weekNumber);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      const { error } = await supabase
        .from("grc_soc_progress")
        .upsert(
          {
            user_id: user.id,
            week_number: weekNumber,
            completed_topics: updated.completed_topics,
            documentation_completed: updated.documentation_completed,
            project_completed: updated.project_completed,
            notes: updated.notes,
            resources: updated.resources,
            evidence: updated.evidence,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,week_number" }
        );

      if (error) throw error;
    } catch (error) {
      console.error("Roadmap save error:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save your progress."
      );
      setProgress((previous) => ({
        ...previous,
        [weekNumber]: current,
      }));
    } finally {
      setSavingWeek(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F1DF] text-[#405447]">
        <p className="font-serif text-2xl">Loading your roadmap... ♡</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-4 py-8 text-[#405447] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <a
          href="/dashboard"
          className="mb-8 inline-flex text-sm text-[#806E63] hover:text-[#405447]"
        >
          ← Back to dashboard
        </a>

        <header className="mb-8">
          <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#A7837B]">
            Your 2027 career journey
          </p>

          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
            Cybersecurity Roadmap<span className="text-[#C58F91]">.</span>
          </h1>

          <p className="mt-3 text-[#806E63]">
            SOC Analyst + Information Security GRC
          </p>

          <p className="mt-3 max-w-xl text-[#806E63]">
            Learn, practise, document and grow. Every completed step brings
            you closer to your cybersecurity career. ♡
          </p>
        </header>

        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <section className="mb-8 rounded-3xl bg-[#DCE6D5] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#61715F]">Your overall progress</p>
              <h2 className="mt-2 font-serif text-3xl">
                {overallCompleted} of 52 weeks completed
              </h2>
            </div>

            <p className="font-serif text-4xl font-semibold">
              {overallPercentage}%
            </p>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/70">
            <div
              className="h-full rounded-full bg-[#789477] transition-all"
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
        </section>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Phase 1",
              subtitle: "Weeks 1–24",
              description: "SOC Analyst Preparation",
              color: "bg-[#EBCFD0]",
            },
            {
              title: "Phase 2",
              subtitle: "Weeks 25–44",
              description: "GRC Specialization",
              color: "bg-[#DAD4E9]",
            },
            {
              title: "Phase 3",
              subtitle: "Weeks 45–52",
              description: "Integration & Career",
              color: "bg-[#C9DCE5]",
            },
          ].map((phase) => (
            <div key={phase.title} className={`rounded-3xl p-5 ${phase.color}`}>
              <p className="text-sm text-[#806E63]">{phase.title}</p>
              <h2 className="mt-1 font-serif text-2xl">{phase.subtitle}</h2>
              <p className="mt-2 text-sm text-[#806E63]">
                {phase.description}
              </p>
            </div>
          ))}
        </div>

        {(["SOC", "GRC", "Integration"] as const).map((phase) => {
          const phaseWeeks = weeks.filter((week) => week.phase === phase);

          const phaseName =
            phase === "SOC"
              ? "Phase 1: SOC Analyst Preparation"
              : phase === "GRC"
                ? "Phase 2: GRC Specialization"
                : "Phase 3: Integration and Career Preparation";

          return (
            <section key={phase} className="mb-10">
              <h2 className="mb-5 font-serif text-2xl sm:text-3xl">
                {phaseName}
              </h2>

              <div className="space-y-4">
                {phaseWeeks.map((week) => {
                  const item = progress[week.number] || {
                    completed_topics: [],
                    documentation_completed: false,
                    project_completed: false,
                    notes: "",
                    resources: "",
                    evidence: "",
                  };

                  const percentage = getWeekProgress(week);
                  const expanded = expandedWeek === week.number;

                  return (
                    <article
                      key={week.number}
                      className="overflow-hidden rounded-3xl bg-white/80 shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedWeek(
                            expanded ? null : week.number
                          )
                        }
                        className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left sm:p-6"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs uppercase tracking-widest text-[#A7837B]">
                            Week {week.number} · {week.dates}
                          </p>

                          <h3 className="mt-2 font-serif text-xl sm:text-2xl">
                            {week.title}
                          </h3>

                          <div className="mt-3 h-2 max-w-xs overflow-hidden rounded-full bg-[#EEE8DD]">
                            <div
                              className="h-full rounded-full bg-[#789477]"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <p className="mt-2 text-xs text-[#806E63]">
                            {percentage}% completed
                            {isWeekComplete(week) && " · Week completed ♡"}
                          </p>
                        </div>

                        <span className="text-xl text-[#A7837B]">
                          {expanded ? "−" : "+"}
                        </span>
                      </button>

                      {expanded && (
                        <div className="border-t border-[#EEE5D9] px-5 py-6 sm:px-6">
                          <h4 className="mb-4 font-serif text-xl">
                            Learning topics
                          </h4>

                          <div className="space-y-3">
                            {week.topics.map((topic, index) => (
                              <label
                                key={index}
                                className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#665E55]"
                              >
                                <input
                                  type="checkbox"
                                  checked={item.completed_topics.includes(topic)}
                                  disabled={savingWeek === week.number}
                                  onChange={(event) => {
                                    const next = event.target.checked
                                      ? [...item.completed_topics, topic]
                                      : item.completed_topics.filter(
                                          (value) => value !== topic
                                        );

                                    saveProgress(week.number, {
                                      completed_topics: next,
                                    });
                                  }}
                                  className="mt-1 h-4 w-4 shrink-0 accent-[#789477]"
                                />
                                <span>{topic}</span>
                              </label>
                            ))}
                          </div>

                          <div className="mt-8 rounded-2xl bg-[#E8EEE5] p-5">
                            <h4 className="font-serif text-xl">
                              Weekly documentation
                            </h4>

                            <p className="mt-2 text-sm text-[#806E63]">
                              {week.documentation}
                            </p>

                            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                              <input
                                type="checkbox"
                                checked={item.documentation_completed}
                                disabled={savingWeek === week.number}
                                onChange={(event) =>
                                  saveProgress(week.number, {
                                    documentation_completed:
                                      event.target.checked,
                                  })
                                }
                                className="h-4 w-4 accent-[#789477]"
                              />
                              Documentation completed
                            </label>
                          </div>

                          <div className="mt-4 rounded-2xl bg-[#F7E9E8] p-5">
                            <h4 className="font-serif text-xl">
                              Practical project
                            </h4>

                            <p className="mt-2 text-sm leading-7 text-[#806E63]">
                              {week.project}
                            </p>

                            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                              <input
                                type="checkbox"
                                checked={item.project_completed}
                                disabled={savingWeek === week.number}
                                onChange={(event) =>
                                  saveProgress(week.number, {
                                    project_completed: event.target.checked,
                                  })
                                }
                                className="h-4 w-4 accent-[#789477]"
                              />
                              Practical project completed
                            </label>
                          </div>

                          {savingWeek === week.number && (
                            <p className="mt-4 text-xs text-[#806E63]">
                              Saving your progress...
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

        <footer className="mt-12 border-t border-[#E5D8C7] py-6 text-center">
          <p className="font-serif text-lg text-[#806E63]">
            dear diary<span className="text-[#C58F91]">.</span>
          </p>
          <p className="mt-1 text-xs text-[#A18C80]">
            One step at a time, towards the career you dream of. ♡
          </p>
        </footer>
      </div>
    </main>
  );
}