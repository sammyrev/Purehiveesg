import styles from "./DemoSkeleton.module.css";

export type DemoSkeletonVariant = "dashboard" | "sites" | "site" | "evidence" | "team" | "issues" | "issueDetail" | "contracts" | "contractDetail" | "contractCreate" | "contractRequirements" | "requirementDetail" | "missingEvidence" | "reports" | "reportSelectSite" | "reportSelectContract" | "reportSelectPeriod" | "reportSelectContents" | "reportPreview" | "auditHistory" | "recordDetail" | "list";

const SkeletonLine = ({ className = "" }: { className?: string }) => <span className={`${styles.line} ${className}`} />;
const SkeletonCard = ({ className = "", children }: { className?: string; children?: React.ReactNode }) => <div className={`${styles.card} ${className}`}>{children}</div>;

function DashboardSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <div className={styles.stats}><SkeletonCard className={styles.stat}><SkeletonLine className={styles.icon} /><SkeletonLine className={styles.label} /><SkeletonLine className={styles.value} /><SkeletonLine className={styles.copy} /></SkeletonCard><SkeletonCard className={styles.stat}><SkeletonLine className={styles.icon} /><SkeletonLine className={styles.label} /><SkeletonLine className={styles.value} /><SkeletonLine className={styles.copy} /></SkeletonCard><SkeletonCard className={styles.stat}><SkeletonLine className={styles.icon} /><SkeletonLine className={styles.label} /><SkeletonLine className={styles.value} /><SkeletonLine className={styles.copy} /></SkeletonCard><SkeletonCard className={styles.stat}><SkeletonLine className={styles.icon} /><SkeletonLine className={styles.label} /><SkeletonLine className={styles.value} /><SkeletonLine className={styles.copy} /></SkeletonCard><SkeletonCard className={styles.stat}><SkeletonLine className={styles.icon} /><SkeletonLine className={styles.label} /><SkeletonLine className={styles.value} /><SkeletonLine className={styles.copy} /></SkeletonCard></div>
    <SkeletonCard className={styles.pipeline}><SkeletonLine className={styles.pipelineTitle} /><div className={styles.pipelineSteps}><SkeletonLine className={styles.pipelineStep} /><SkeletonLine className={styles.pipelineStep} /><SkeletonLine className={styles.pipelineStep} /><SkeletonLine className={styles.pipelineStep} /></div></SkeletonCard>
    <div className={styles.dashboardColumns}><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><div className={styles.photoRows}><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /></div></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.tableRow} /><SkeletonLine className={styles.tableRow} /><SkeletonLine className={styles.tableRow} /></SkeletonCard></div><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard></div></div>
  </>;
}

function SitesSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitleLong} /></div><SkeletonLine className={`${styles.button} ${styles.buttonShort}`} /></div>
    <div className={styles.filterBar}><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.search} /></div>
    <SkeletonCard className={styles.table}><SkeletonLine className={styles.tableHeader} /><SkeletonLine className={styles.siteRow} /><SkeletonLine className={styles.siteRow} /><SkeletonLine className={styles.siteRow} /><SkeletonLine className={styles.siteRow} /><SkeletonLine className={styles.siteRow} /><SkeletonLine className={styles.siteRow} /></SkeletonCard>
  </>;
}

function SiteSkeleton({ evidence = false }: { evidence?: boolean }) {
  return <>
    <SkeletonLine className={styles.breadcrumb} />
    <div className={styles.siteHeader}><SkeletonLine className={styles.siteIcon} /><div><SkeletonLine className={styles.siteTitle} /><SkeletonLine className={styles.siteMeta} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <SkeletonLine className={styles.tabs} />
    {evidence ? <><div className={styles.filterBar}><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.search} /></div><SkeletonCard className={styles.evidenceTable}><SkeletonLine className={styles.tableHeader} /><SkeletonLine className={styles.evidenceRow} /><SkeletonLine className={styles.evidenceRow} /><SkeletonLine className={styles.evidenceRow} /><SkeletonLine className={styles.evidenceRow} /><SkeletonLine className={styles.evidenceRow} /></SkeletonCard></> : <><div className={styles.detailStats}><SkeletonCard className={styles.detailStat} /><SkeletonCard className={styles.detailStat} /><SkeletonCard className={styles.detailStat} /><SkeletonCard className={styles.detailStat} /></div><div className={styles.detailColumns}><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><div className={styles.photoRows}><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /></div></SkeletonCard></div><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard></div></div></>}
  </>;
}

function TeamSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><SkeletonLine className={`${styles.button} ${styles.buttonShort}`} /></div>
    <SkeletonLine className={styles.tabs} />
    <SkeletonCard className={styles.table}><SkeletonLine className={styles.tableHeader} /><SkeletonLine className={styles.memberRow} /><SkeletonLine className={styles.memberRow} /><SkeletonLine className={styles.memberRow} /><SkeletonLine className={styles.memberRow} /><SkeletonLine className={styles.memberRow} /></SkeletonCard>
    <SkeletonCard className={styles.permissions}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.tableHeader} /><SkeletonLine className={styles.permissionRow} /><SkeletonLine className={styles.permissionRow} /><SkeletonLine className={styles.permissionRow} /><SkeletonLine className={styles.permissionRow} /></SkeletonCard>
  </>;
}

function IssuesSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <div className={styles.issuesStats}>{Array.from({ length: 6 }, (_, index) => <SkeletonCard className={styles.issuesStat} key={index}><SkeletonLine className={styles.issueBadge} /><SkeletonLine className={styles.issueCount} /></SkeletonCard>)}</div>
    <div className={styles.issuesFilter}><SkeletonLine className={styles.issueChip} /><SkeletonLine className={styles.issueChip} /><SkeletonLine className={styles.issueChip} /><SkeletonLine className={styles.issueChip} /><SkeletonLine className={styles.issueSelect} /><SkeletonLine className={styles.issueSelect} /><SkeletonLine className={styles.issueSearch} /></div>
    <SkeletonCard className={styles.issuesTable}><SkeletonLine className={styles.issueTableHeader} />{Array.from({ length: 7 }, (_, index) => <SkeletonLine className={styles.issueTableRow} key={index} />)}</SkeletonCard>
  </>;
}

function ContractsSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><SkeletonLine className={`${styles.button} ${styles.buttonShort}`} /></div>
    <div className={styles.filterBar}><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.filter} /><SkeletonLine className={styles.search} /></div>
    <div className={styles.contractGrid}>{Array.from({ length: 6 }, (_, index) => <SkeletonCard className={styles.contractCard} key={index}><div className={styles.contractCardHeader}><SkeletonLine className={styles.contractIcon} /><div><SkeletonLine className={styles.contractTitle} /><SkeletonLine className={styles.contractMeta} /></div><SkeletonLine className={styles.contractBadge} /></div><div className={styles.contractStats}><SkeletonLine className={styles.contractStat} /><SkeletonLine className={styles.contractStat} /><SkeletonLine className={styles.contractStat} /></div><SkeletonLine className={styles.contractProgressLabel} /><SkeletonLine className={styles.contractProgress} /><SkeletonLine className={styles.contractStatus} /></SkeletonCard>)}</div>
  </>;
}

function ContractDetailSkeleton() {
  return <>
    <div className={styles.contractDetailHeader}><SkeletonLine className={styles.contractDetailIcon} /><div><SkeletonLine className={styles.contractDetailTitle} /><SkeletonLine className={styles.contractDetailMeta} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <SkeletonLine className={styles.tabs} />
    <div className={styles.contractDetailStats}><SkeletonCard className={styles.contractDetailStat} /><SkeletonCard className={styles.contractDetailStat} /><SkeletonCard className={styles.contractDetailStat} /><SkeletonCard className={styles.contractDetailStat} /></div>
    <div className={styles.contractDetailToolbar}><div><SkeletonLine className={styles.requirementsTitle} /><SkeletonLine className={styles.requirementsSubtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.buttonWide} /><SkeletonLine className={styles.buttonWide} /></div></div>
    <SkeletonCard className={styles.contractDetailTable}><SkeletonLine className={styles.requirementsTableHeader} />{Array.from({ length: 8 }, (_, index) => <SkeletonLine className={styles.requirementTableRow} key={index} />)}</SkeletonCard>
  </>;
}

function ContractCreateSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitleLong} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <div className={styles.contractCreateColumns}><SkeletonCard className={styles.contractForm}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.formField} /><div className={styles.formFieldRow}><SkeletonLine className={styles.formField} /><SkeletonLine className={styles.formField} /></div><div className={styles.formFieldRow}><SkeletonLine className={styles.formField} /><SkeletonLine className={styles.formField} /></div><SkeletonLine className={styles.chipRow} /><SkeletonLine className={styles.chipRow} /><SkeletonLine className={styles.formField} /></SkeletonCard><div className={styles.contractAside}><SkeletonCard className={styles.uploadCard}><SkeletonLine className={styles.uploadIcon} /><SkeletonLine className={styles.uploadTitle} /><SkeletonLine className={styles.uploadCopy} /><SkeletonLine className={styles.buttonShort} /></SkeletonCard><SkeletonCard className={styles.nextCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.nextRow} /><SkeletonLine className={styles.nextRow} /><SkeletonLine className={styles.nextRow} /></SkeletonCard></div></div>
  </>;
}

function ContractRequirementsSkeleton() {
  return <>
    <div className={styles.contractRequirementsHeader}><SkeletonLine className={styles.contractRequirementsIcon} /><div><SkeletonLine className={styles.contractRequirementsTitle} /><SkeletonLine className={styles.contractRequirementsMeta} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <SkeletonLine className={styles.tabs} />
    <div className={styles.contractRequirementStats}><SkeletonCard className={styles.contractRequirementStat} /><SkeletonCard className={styles.contractRequirementStat} /><SkeletonCard className={styles.contractRequirementStat} /><SkeletonCard className={styles.contractRequirementStat} /></div>
    <div className={styles.requirementsToolbar}><div><SkeletonLine className={styles.requirementsTitle} /><SkeletonLine className={styles.requirementsSubtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.buttonWide} /><SkeletonLine className={styles.buttonWide} /></div></div>
    <SkeletonCard className={styles.requirementsTable}><SkeletonLine className={styles.requirementsTableHeader} />{Array.from({ length: 8 }, (_, index) => <SkeletonLine className={styles.requirementTableRow} key={index} />)}</SkeletonCard>
  </>;
}

function RequirementDetailSkeleton() {
  return <>
    <div className={styles.requirementDetailHeader}><SkeletonLine className={styles.requirementDetailIcon} /><div><SkeletonLine className={styles.requirementDetailTitle} /><SkeletonLine className={styles.requirementDetailMeta} /></div><SkeletonLine className={styles.button} /></div>
    <SkeletonCard className={styles.requirementDetailCoverage}><SkeletonLine className={styles.requirementDetailHeading} /><SkeletonLine className={styles.requirementDetailCalendar} /></SkeletonCard>
    <div className={styles.requirementDetailColumns}><SkeletonCard className={styles.requirementDetailLinked}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.requirementDetailTable} /><SkeletonLine className={styles.requirementDetailTable} /><SkeletonLine className={styles.requirementDetailTable} /><SkeletonLine className={styles.requirementDetailTable} /><SkeletonLine className={styles.requirementDetailTable} /></SkeletonCard><SkeletonCard className={styles.requirementDetailSpec}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard></div>
  </>;
}

function MissingEvidenceSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitleLong} /></div><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div>
    <SkeletonCard className={styles.missingEvidenceBanner}><SkeletonLine className={styles.missingEvidenceIcon} /><div><SkeletonLine className={styles.missingEvidenceBannerTitle} /><SkeletonLine className={styles.missingEvidenceBannerCopy} /></div></SkeletonCard>
    <div className={styles.missingEvidenceToolbar}><div className={styles.missingEvidenceFilters}><SkeletonLine className={styles.missingEvidenceFilter} /><SkeletonLine className={styles.missingEvidenceFilter} /><SkeletonLine className={styles.missingEvidenceFilter} /><SkeletonLine className={styles.missingEvidenceFilter} /><SkeletonLine className={styles.missingEvidenceFilter} /></div><SkeletonLine className={styles.missingEvidenceDate} /></div>
    <SkeletonCard className={styles.missingEvidenceTable}><SkeletonLine className={styles.missingEvidenceTableHeader} />{Array.from({ length: 7 }, (_, index) => <SkeletonLine className={styles.missingEvidenceRow} key={index} />)}</SkeletonCard>
    <SkeletonCard className={styles.missingEvidenceWays}><SkeletonLine className={styles.missingEvidenceWaysTitle} /><SkeletonLine className={styles.missingEvidenceWaysCopy} /><div className={styles.missingEvidenceWayGrid}><SkeletonLine className={styles.missingEvidenceWay} /><SkeletonLine className={styles.missingEvidenceWay} /><SkeletonLine className={styles.missingEvidenceWay} /></div></SkeletonCard>
  </>;
}

function ReportsSkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitleLong} /></div><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div>
    <SkeletonLine className={styles.reportsSectionLabel} />
    <div className={styles.dueReportGrid}><SkeletonCard className={styles.dueReportCard} /><SkeletonCard className={styles.dueReportCard} /><SkeletonCard className={styles.dueReportCard} /></div>
    <div className={styles.reportsFilters}><SkeletonLine className={styles.reportsFilter} /><SkeletonLine className={styles.reportsFilter} /><SkeletonLine className={styles.reportsFilter} /><SkeletonLine className={styles.reportsFilter} /></div>
    <SkeletonCard className={styles.reportsTable}><SkeletonLine className={styles.reportsTableHeader} />{Array.from({ length: 5 }, (_, index) => <SkeletonLine className={styles.reportsTableRow} key={index} />)}</SkeletonCard>
  </>;
}

function AuditHistorySkeleton() {
  return <>
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div>
    <SkeletonLine className={styles.auditAlert} />
    <div className={styles.auditFilters}><SkeletonLine className={styles.auditFilter} /><SkeletonLine className={styles.auditFilter} /><SkeletonLine className={styles.auditFilter} /><SkeletonLine className={styles.auditFilter} /><SkeletonLine className={styles.auditSearch} /></div>
    <SkeletonCard className={styles.auditTable}><SkeletonLine className={styles.auditHeader} />{Array.from({ length: 8 }, (_, index) => <SkeletonLine className={styles.auditRow} key={index} />)}</SkeletonCard>
  </>;
}

function ReportSelectSiteSkeleton() {
  return <div className={styles.reportSelectSiteSkeleton}>
    <div className={styles.reportStepsSkeleton}><SkeletonCard className={styles.reportStepSkeleton} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /></div>
    <div className={styles.reportStepBodySkeleton}><SkeletonLine className={styles.reportSelectTitle} /><SkeletonLine className={styles.reportSelectSubtitle} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonLine className={styles.reportContinueSkeleton} /></div>
    <SkeletonCard className={styles.reportSummarySkeleton}><SkeletonLine className={styles.reportSummaryTitle} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /></SkeletonCard>
  </div>;
}

function ReportSelectContractSkeleton() {
  return <div className={styles.reportSelectSiteSkeleton}>
    <div className={styles.reportStepsSkeleton}><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonCard className={styles.reportStepSkeleton} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /></div>
    <div className={styles.reportStepBodySkeleton}><SkeletonLine className={styles.reportSelectTitle} /><SkeletonLine className={styles.reportSelectSubtitle} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><div className={styles.reportContractActionsSkeleton}><SkeletonLine className={styles.reportBackSkeleton} /><SkeletonLine className={styles.reportContinueSkeleton} /></div></div>
    <SkeletonCard className={styles.reportSummarySkeleton}><SkeletonLine className={styles.reportSummaryTitle} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /></SkeletonCard>
  </div>;
}

function ReportSelectPeriodSkeleton() {
  return <div className={styles.reportSelectSiteSkeleton}>
    <div className={styles.reportStepsSkeleton}><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonCard className={styles.reportStepSkeleton} /><SkeletonLine className={styles.reportStepSkeletonIdle} /></div>
    <div className={styles.reportStepBodySkeleton}><SkeletonLine className={styles.reportSelectTitle} /><SkeletonLine className={styles.reportSelectSubtitle} /><div className={styles.reportPeriodChipsSkeleton}><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /></div><div className={styles.reportDateRowSkeleton}><SkeletonLine /><SkeletonLine /></div><SkeletonCard className={styles.reportPeriodAlertSkeleton} /><div className={styles.reportContractActionsSkeleton}><SkeletonLine className={styles.reportBackSkeleton} /><SkeletonLine className={styles.reportContinueSkeleton} /></div></div>
    <SkeletonCard className={styles.reportSummarySkeleton}><SkeletonLine className={styles.reportSummaryTitle} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /></SkeletonCard>
  </div>;
}

function ReportSelectContentsSkeleton() {
  return <div className={styles.reportSelectSiteSkeleton}>
    <div className={styles.reportStepsSkeleton}><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonLine className={styles.reportStepSkeletonIdle} /><SkeletonCard className={styles.reportStepSkeleton} /></div>
    <div className={styles.reportStepBodySkeleton}><SkeletonLine className={styles.reportSelectTitle} /><SkeletonLine className={styles.reportSelectSubtitle} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonCard className={styles.reportOptionSkeleton} /><SkeletonLine className={styles.reportSectionLabelSkeleton} /><SkeletonLine className={styles.reportPhotoChipsSkeleton} /><div className={styles.reportContractActionsSkeleton}><SkeletonLine className={styles.reportBackSkeleton} /><SkeletonLine className={styles.reportPreviewSkeleton} /></div></div>
    <SkeletonCard className={styles.reportSummarySkeleton}><SkeletonLine className={styles.reportSummaryTitle} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /><SkeletonLine className={styles.reportSummaryRow} /></SkeletonCard>
  </div>;
}

function ReportPreviewSkeleton() {
  return <div className={styles.reportPreviewSkeletonRoot}>
    <div className={styles.reportPreviewHeaderSkeleton}><div><SkeletonLine className={styles.reportPreviewTitleSkeleton} /><SkeletonLine className={styles.reportPreviewSubtitleSkeleton} /></div><SkeletonLine className={styles.reportEditSkeleton} /></div>
    <div className={styles.reportPreviewLayoutSkeleton}><SkeletonCard className={styles.reportPreviewStageSkeleton}><SkeletonCard className={styles.reportPaperSkeleton}><SkeletonLine className={styles.reportPaperHeaderSkeleton} /><SkeletonLine className={styles.reportPaperTitleSkeleton} /><div className={styles.reportStatsSkeleton}><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /></div><SkeletonLine className={styles.reportPaperSectionSkeleton} /><SkeletonLine className={styles.reportTableSkeleton} /><SkeletonLine className={styles.reportPaperSectionSkeleton} /><div className={styles.reportPhotosSkeleton}><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /></div></SkeletonCard><SkeletonLine className={styles.reportPagerSkeleton} /></SkeletonCard><div className={styles.reportExportSkeleton}><SkeletonCard className={styles.reportExportCardSkeleton} /><SkeletonCard className={styles.reportExportCardSkeleton} /><SkeletonCard className={styles.reportExportCardSkeleton} /></div></div>
  </div>;
}

function IssueDetailSkeleton() {
  return <>
    <SkeletonLine className={styles.breadcrumb} />
    <div className={styles.issueDetailHeader}><div><SkeletonLine className={styles.issueDetailTitle} /><SkeletonLine className={styles.issueDetailSubtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={styles.buttonShort} /></div></div>
    <SkeletonCard className={styles.issueStatusTrack} />
    <div className={styles.issueDetailColumns}><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><div className={styles.photoRows}><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /></div><SkeletonLine className={styles.detailQuote} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><div className={styles.photoRows}><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /><SkeletonLine className={styles.photo} /></div></SkeletonCard></div><div className={styles.column}><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard><SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard></div></div>
  </>;
}

/** A record or issue detail screen: back link, title, a big photo with thumbnails, and a side panel of facts and actions. */
function RecordDetailSkeleton() {
  return <>
    <SkeletonLine className={styles.breadcrumb} />
    <div className={styles.header}><div><SkeletonLine className={styles.title} /><SkeletonLine className={styles.subtitle} /></div><div className={styles.actions}><SkeletonLine className={styles.button} /><SkeletonLine className={`${styles.button} ${styles.buttonWide}`} /></div></div>
    <div className={styles.detailColumns}>
      <div className={styles.column}>
        <SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.recordHero} /><div className={styles.recordThumbs}><SkeletonLine className={styles.recordThumb} /><SkeletonLine className={styles.recordThumb} /><SkeletonLine className={styles.recordThumb} /><SkeletonLine className={styles.recordThumb} /></div></SkeletonCard>
        <SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard>
      </div>
      <div className={styles.column}>
        <SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.cardSubtitle} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /><SkeletonLine className={styles.row} /></SkeletonCard>
        <SkeletonCard className={styles.largeCard}><SkeletonLine className={styles.cardTitle} /><SkeletonLine className={styles.recordNote} /><SkeletonLine className={styles.button} /></SkeletonCard>
      </div>
    </div>
  </>;
}

/** A simple list of rows, for small lists that sit inside an already-drawn page. */
function ListSkeleton() {
  return <SkeletonCard className={styles.table}>{[0, 1, 2, 3, 4].map((row) => <SkeletonLine key={row} className={styles.siteRow} />)}</SkeletonCard>;
}

export default function DemoSkeleton({ variant }: { variant: DemoSkeletonVariant }) {
  return <div className={`${styles.skeletonRoot} ${styles[variant]}`} aria-label="Loading screen" aria-busy="true">
    {variant === "dashboard" ? <DashboardSkeleton /> : null}
    {variant === "sites" ? <SitesSkeleton /> : null}
    {variant === "site" ? <SiteSkeleton /> : null}
    {variant === "evidence" ? <SiteSkeleton evidence /> : null}
    {variant === "team" ? <TeamSkeleton /> : null}
    {variant === "issues" ? <IssuesSkeleton /> : null}
    {variant === "issueDetail" ? <IssueDetailSkeleton /> : null}
    {variant === "contracts" ? <ContractsSkeleton /> : null}
    {variant === "contractDetail" ? <ContractDetailSkeleton /> : null}
    {variant === "contractCreate" ? <ContractCreateSkeleton /> : null}
    {variant === "contractRequirements" ? <ContractRequirementsSkeleton /> : null}
    {variant === "requirementDetail" ? <RequirementDetailSkeleton /> : null}
    {variant === "missingEvidence" ? <MissingEvidenceSkeleton /> : null}
    {variant === "reports" ? <ReportsSkeleton /> : null}
    {variant === "reportSelectSite" ? <ReportSelectSiteSkeleton /> : null}
    {variant === "reportSelectContract" ? <ReportSelectContractSkeleton /> : null}
    {variant === "reportSelectPeriod" ? <ReportSelectPeriodSkeleton /> : null}
    {variant === "reportSelectContents" ? <ReportSelectContentsSkeleton /> : null}
    {variant === "reportPreview" ? <ReportPreviewSkeleton /> : null}
    {variant === "auditHistory" ? <AuditHistorySkeleton /> : null}
    {variant === "recordDetail" ? <RecordDetailSkeleton /> : null}
    {variant === "list" ? <ListSkeleton /> : null}
  </div>;
}
