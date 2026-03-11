const subdomain = window.location.hostname.split('.')[0];
console.log(`Subdomain: ${subdomain}`);

export const MOBILE_ERS_BASE = '/Mobile_ERS/rest';

export const GET_USER_INFO = (host: string) => `${host}/rest_ejb/was.1/user/personInfo`;
export const VALIDATE_WA_QUALS = (host: string) => `${host}/rest/cpj/validwa`;
export const GET_ERS_DETAILS = (host: string, xref: string, seq?: string) => {
    let url = `${host}/rest/ersso/${xref}`;
    if (seq) return url + `?seq=${seq}`;
    return url;
};
export const GET_ERS_DETAILS_BULK = (host: string) => `${host}/rest/ersso/ersList`;
export const GET_ERS_INFO = (host: string, xref: string, seq?: string) => {
    let url = `${host}/rest/ersso/info/${xref}`;
    if (seq) return url + `?seq=${seq}`;
    return url;
};
export const GET_ERS_SHIELDING_POLY_REQ = (host: string, xref: string, seq?: string) => {
    let url = `${host}/rest/shielding/poly/${xref}/requirements`;
    if (seq) return url + `?seq=${seq}`;
    return url;
};
export const GET_ERS_SHIELDING_LEAD_REQ = (host: string, xref: string, seq?: string) => {
    let url = `${host}/rest/shielding/lead/${xref}/requirements`;
    if (seq) return url + `?seq=${seq}`;
    return url;
};
export const GET_ERS_SHIELDING_RELATED = (host: string, xref: string) => `${host}/rest/shielding/${xref}/related`;
export const GET_MY_INFO_OQE = (host: string, xref: string) => `${host}/rest/ersso/signature/${xref}`;
export const POST_ERS_SIGNATURE_SIGN_OFF = (host: string, xref: string) => `${host}/rest/ersso/signature/signoff/${xref}`;
export const GET_ERS_BY_HULL_AND_JOINT = (host: string, hull: string, joint: string) => `${host}/rest/cpj/xref/${hull}/${joint}`;

export const GET_CPJ_ASSIGNMENTS = (host: string, xref: string, hull: string, joint: string) => {
    let query = `${host}/rest/cpj/assignments/`;
    let firstParam = true;

    const queryObject = { query, firstParam };

    appendQueryParamToUrl(queryObject, 'xref', xref);
    appendQueryParamToUrl(queryObject, "ship", hull);
    appendQueryParamToUrl(queryObject, "joint", joint);

    return queryObject.query;
};
export const GET_CPJ_TEMPERATURES = (host: string, techniqueSheet: string, thickness2: string) => `${host}/rest/cpj/temperatures/${techniqueSheet}/${thickness2}`
export const GET_ERS_SEARCH_HULL_OR_JOINT = (host: string, hull: string, joint: string) => {
    let query = `${host}/rest/ersso/search`;
    let firstParam = true;

    const queryObject = { query, firstParam };

    appendQueryParamToUrl(queryObject, 'hull', hull);

    appendQueryParamToUrl(queryObject, 'joint', joint);

    return queryObject.query;

};

//PMO-798 - FLEXHOSE
export const GET_ERS_XREF_SEARCH_HULL_LEAD_TRADE_SYSTEMTYPE = (host: string, page: string, rowsPerPage: string, hull: string, systemType: string, leadTrade?: string, nextJob?: string) => {
    let query = `${host}/rest/ersso/search/xrefs`;
    let firstParam = true;

    const queryObject = { query, firstParam };

    appendQueryParamToUrl(queryObject, 'page', page);
    appendQueryParamToUrl(queryObject, 'rowsPerPage', rowsPerPage);
    appendQueryParamToUrl(queryObject, 'systemType', systemType);

    // if hull is wildcard we do not want to add the query parameter so that we can search on all hulls
    if (hull != "*") { appendQueryParamToUrl(queryObject, 'hullSerial', hull); }
    if (leadTrade) { appendQueryParamToUrl(queryObject, 'leadTrade', leadTrade) }
    if (nextJob) { appendQueryParamToUrl(queryObject, 'nextJobERS', nextJob) }

    return queryObject.query;

};
export const ADD_COMMENT_TO_ERS = (host: string, xref: string) => `${host}/rest/ersso/comments/add/${xref}`;
export const CONVERT_SHIELDING_POLY = (host: string) => `${host}/rest/shielding/poly/convert`;
export const CONVERT_SHIELDING_LEAD = (host: string) => `${host}/rest/shielding/lead/convert`;
export const PQS_UPDATE = (host: string) => `${host}/rest/shielding/lead/qual/date`;
export const POST_CPJ_ROUTING = (host: string) => `${host}/rest/cpj/routing`;
export const POST_POLY_ROUTING = (host: string) => `${host}/rest/shielding/poly/routing`;
export const POST_LEAD_ROUTING = (host: string) => `${host}/rest/shielding/lead/routing`;
export const PRINT_CPJ_CARD_RESPONSE = (host: string) => `${host}/rest/cpj/weldproc`;
export const UPDATE_CPJ_WELDER_QUAL = (host: string) => `${host}/rest/cpj/weldqual`;
export const UPDATE_CPJ_TEST_CONSUMABLE = (host: string) => `${host}/rest/cpj/validci`;
export const VALIDATE_CPJ_PQS = (host: string) => `${host}/rest/cpj/validwa`;
export const GET_WELD_PROCEDURE_BY_SEQUENCE = (host: string, xref: string, seq: string) => `${host}/rest/ersso/weldprocedure/${xref}?seq=${seq}`;
export const GET_CPJ_MIC = (host: string, micNumber: string) => `${host}/rest/cpj/md/${micNumber}`;
export const GET_MAKE_FROM_NN = (host: string, hull: string) => `${host}/rest/cpj/mfnn/${hull}`;
export const POST_LEAD_SIGN_OFF = (host: string, xref: string) => `${host}/rest/shielding/lead/signature/signoff/${xref}`;
export const POST_POLY_SIGN_OFF = (host: string, xref: string) => `${host}/rest/shielding/poly/signature/signoff/${xref}`;
export const POST_CPJ_SIGN_OFF = (host: string, xref: string) => `${host}/rest/cpj/signature/signoff/${xref}`;
export const POST_WELD_PROCEDURE = (host: string, xref: string) => `${host}/rest/ersso/weldprocedure/add/${xref}`;
export const POST_WELD_PROCEDURE_ACTION = (host: string, xref: string, action: string) => `${host}/rest/ersso/weldprocedure/set/${xref}/${action}`;
export const DEPROGRESS = (host: string) => `${host}/rest/ersso/deprogress`;

//Mobile ERS
export const GET_ATTACHMENTS = (xref: string, processType: string) => `${MOBILE_ERS_BASE}/getAttachments/${xref}/${processType}`;
export const INSERT_ATTACHMENT = `${MOBILE_ERS_BASE}/insertAttachment`;
export const DELETE_ATTACHMENT = `${MOBILE_ERS_BASE}/deleteAttachment`;
export const KICK_ATTACHMENT = `${MOBILE_ERS_BASE}/deactivateAttachment`;
export const GET_ATTACHMENT_BLOB = `${MOBILE_ERS_BASE}/getAttachmentBlobs`;
export const GET_CURRENT_ROUTING = (xref: string, xrefSequence: string) => `${MOBILE_ERS_BASE}/getCurrentRouting/${xref}/${xrefSequence}`; //getPendingSignatures
export const GET_PENDING_SIGNATURES = (xref: string, xrefSequence: string) => `${MOBILE_ERS_BASE}/getPendingSignatures/${xref}/${xrefSequence}`;
export const GET_ERS_OVERALL_DATA = (xref: string) => `${MOBILE_ERS_BASE}/getOverallData/${xref}`;
export const GET_ERS_OVERALL_SEQ_DATA = (xref: string) => `${MOBILE_ERS_BASE}/getOverallSeqData/${xref}`;
export const UPDATE_ADMIN_AUDITORIAL = `${MOBILE_ERS_BASE}/adminUpdateEditorial`;
export const DELETE_PPPLS_RECORDS = (xref: string, sequence: string, processType: string) => `${MOBILE_ERS_BASE}/deleteForJFP2/${xref}/${sequence}/${processType}`;
export const IS_ERS_UP_TO_DATE = `${MOBILE_ERS_BASE}/isXrefUpToDate`;
export const INSERT_OVERRIDE = `${MOBILE_ERS_BASE}/insertOverride`;
export const DISABLE_OVERRIDE = `${MOBILE_ERS_BASE}/disableOverride`;
export const BI_METALLIC_VALIDATION = (techSheet: string, thickestDim: string, preHeat: string, jiMaterial: string, jointType: string) => `${MOBILE_ERS_BASE}/biMetallicPreHeatValidation/${techSheet}/${thickestDim}/${preHeat}/${jiMaterial}/${jointType}`

export const GET_ALL_CPJ_SIGNATURES = (xref: string, seq?: string) => {
    let url = `${MOBILE_ERS_BASE}/getSignatures/${xref}`;
    if (seq) return url + `/${seq}`;
    return url;
};
export const GET_ALL_CPJ_ROUTINGS_SUMMARY = (xref: string, seq?: string) => {
    let url = `${MOBILE_ERS_BASE}/getRoutingsSummary/${xref}`;
    if (seq) return url + `/${seq}`;
    return url;
};
export const GET_REQUIRED_VALIDATIONS = (processType: string, routing: string) => {
    return `${MOBILE_ERS_BASE}/getRequiredValidations/${processType}/${routing}`;
};
export const GET_OVERRIDES = (xref: string, seq: string, processType: string) => {
    return `${MOBILE_ERS_BASE}/getOverrides/${xref}/${seq}/${processType}`;
};
export const GET_THICKNESS_SUMMARY = (xref: string, seq: string) => {
    return `${MOBILE_ERS_BASE}/getThicknessSummary/${xref}/${seq}`;
};
export const GET_THICKNESS_SUMMARYS = (xref: string, seq: string) => {
    return `${MOBILE_ERS_BASE}/getAllThicknessSummarys/${xref}/${seq}`;
};
export const GET_STOP_LIGHT_STATUS = (xref: string, seq: string) => {
    return `${MOBILE_ERS_BASE}/getStopLightStatus/${xref}/${seq}`;
};
export const GET_STOP_LIGHT_STATUSES = (xref: string) => {
    return `${MOBILE_ERS_BASE}/getAllStopLightStatuses/${xref}`;
};
export const GET_NUMBER_OF_LEAD_LAYERS = (xref: string, seq: string) => {
    return `${MOBILE_ERS_BASE}/getNumberOfLeadLayers/${xref}/${seq}`;
};
export const GET_POLY_FIRST_LAYER_TYPE = (xref: string, seq: string) => {
    return `${MOBILE_ERS_BASE}/getPolyFirstLayerType/${xref}/${seq}`;
};
export const GET_LEAD_THICKNESS = (xref: string, seq: string, processType: string) => {
    return `${MOBILE_ERS_BASE}/getLeadThickness/${xref}/${seq}/${processType}`;
};
export const GET_ALL_ERS_DATA_FOR_PROCESS = (xref: string, seq: string, processType: string) => {
    return `${MOBILE_ERS_BASE}/gatherAllData/${xref}/${seq}/${processType}`;
};
export const GET_SIGNATURES_FOR_REWORK = (xref: string, seq: string, processType: string) => {
    return `${MOBILE_ERS_BASE}/getSignaturesForRework/${xref}/${seq}/${processType}`;
};

export const GET_SIGNATURES_FOR_CUT_CHIT = (xref: string, seq: string, processType: string) => {
    return `${MOBILE_ERS_BASE}/getSignaturesForCutChit/${xref}/${seq}/${processType}`;
};

export const GET_CURRENT_LAYER = (xref: string, seq: string, processType: string, currentRouting: string) => {
    return `${MOBILE_ERS_BASE}/getCurrentLayer/${xref}/${seq}/${processType}/${currentRouting}`;
};
export const POST_KAFKA_EVENT = `${MOBILE_ERS_BASE}/postKafkaEvent`;
export const GET_KAFKA_CODE_FOR_EVENT = `${MOBILE_ERS_BASE}/getKafkaCodeForEvent`;
export const POST_EXECUTE_SIGN = `${MOBILE_ERS_BASE}/executeSign`;
export const POST_EXECUTE_HYBRID_SIGN = `${MOBILE_ERS_BASE}/executeHybridSign`;
export const POST_ADMIN_UPDATE_REWORK = `${MOBILE_ERS_BASE}/adminUpdateRework`;
export const GET_NEXT_STATE_WITH_CONDITION_CHECK = `${MOBILE_ERS_BASE}/getNextStateWithConditionCheck`;
//export const GET_CPJ_SUPER_USER = (processType:string)=> `${MOBILE_ERS_BASE}/checkForSuperUser/${processType}`;
export const ADD_COMMENT_TO_ERS_CPJ = (xref: string) => `${MOBILE_ERS_BASE}/addComment/${xref}`;
export const INITIATE_CPJ_JOINT = `${MOBILE_ERS_BASE}/initializeJoint`;
export const INITIATE_CPJ_PROPERTIES = `${MOBILE_ERS_BASE}/initialize`;
export const POST_CPJ_CUT_CHIT = `${MOBILE_ERS_BASE}/cutChit`;
export const GET_OQE = (processType: string, currentRouting: string) => `${MOBILE_ERS_BASE}/getOqe/${processType}/${currentRouting}`;
export const GET_OQE_FOR_PROCESS_TYPE = (processType: string) => `${MOBILE_ERS_BASE}/getOqeForProcessType/${processType}`;
export const GET_WELDER_COUNT_AND_CHECK_FOR_FINAL_SIGN = (xref: string, xrefSequence: string, welderCount: string, currentLayer: string) => `${MOBILE_ERS_BASE}/verifyWelderCountAndCheckForFinalSign/${xref}/${xrefSequence}/${welderCount}/${currentLayer}`;
export const GET_OQE_FOR_FINAL_LAYER = (xref: string, xrefSequence: string, currentLayer: string) => `${MOBILE_ERS_BASE}/getOQEForFinalLayer/${xref}/${xrefSequence}/${currentLayer}`;
export const GET_VALIDATE_MULTIPLE_SIGNS = (xref: string, xrefSequence: string, processType: string, currentRouting: string, userBadge: string) => `${MOBILE_ERS_BASE}/validateMultipleSigners/${xref}/${xrefSequence}/${processType}/${currentRouting}/${userBadge}`;
//TODO new thunk
export const GET_VALIDATE_WELDER_COUNT_AND_CHECK_FOR_FINAL_SIGN = (xref: string, xrefSequence: string, processType: string, currentRouting: string, userBadge: string) => `${MOBILE_ERS_BASE}/verifyWelderCountAndCheckForFinalSign/${xref}/${xrefSequence}/${processType}/${currentRouting}/${userBadge}`;
export const MOBILE_ERS_PREFERENCES = `${MOBILE_ERS_BASE}/preferences`;
export const GET_PERMISSIONS = (processType: string) => `${MOBILE_ERS_BASE}/checkForPermissions/${processType}`;  //TODO new thunk
export const GET_USER_PROFILE = (badge: string) => `${MOBILE_ERS_BASE}/userProfile/${badge}`;
export const GET_CORNERSTONE_EXPIRED = (badge: string) => `${MOBILE_ERS_BASE}/getExpiredUserCertifications/${badge}`;
export const GET_XREFS_SIGN_DATA = (processType: string, hull: string) => `${MOBILE_ERS_BASE}/getXREFSSignData/${processType}/${hull}`;  //PMO-798 - FLEXHOSE

export const GET_ERROR_CODE = (errorId: string) => `${MOBILE_ERS_BASE}/getErrorCode/${errorId}`;
export const GET_ALL_ERROR_CODES = `${MOBILE_ERS_BASE}/getAllErrorCodes`;
export const GET_LOGS_BY_ERROR_CODE = (errorCode: string) => `${MOBILE_ERS_BASE}/getLogsByErrorCode/${errorCode}`;
export const INSERT_LOG = `${MOBILE_ERS_BASE}/insertLog`;
export const GET_VPART_DETAIL_BY_CATALOG_NUMBER = (catalogNumber: string) => `${MOBILE_ERS_BASE}/getVPartDetailByCatalogNumber/${catalogNumber}`;

//PMI
// https://pmi-searchlight-stg.ipde.gdeb.com:7111/searchlight/api/v1/view
export const GET_PMI_VIEWS = (host: string, xref: string, woSpecific: boolean) => {
    let url = `${host}/xref/${xref}`;
    if (!woSpecific) return url + `?work-order-specific=false`;
    return url;
};

export const GET_PMI_VIEW_IMAGE = (host: string, viewName: string, disclosure: string, disclosureRev: string) => {
    return `${host}/${viewName}/${disclosure}/${disclosureRev}/image`;
};


export const THROTTLED_SUBDIRECTORIES: string[] = [
    // EBDTW_EJB_BASE,
    // PMI_BASE
];


interface QueryObject {
    query: string
    firstParam: boolean
}

function appendQueryParamToUrl(queryObject: QueryObject, paramKey: string, paramValue?: string) {
    if (!paramValue) return;

    queryObject.query = queryObject.query + `${queryObject.firstParam ? '?' : '&'}${paramKey}=${paramValue}`;
    queryObject.firstParam = false;
}
export const MapRoutes = {
    VIEW_ERS_RECORD: (xref: string) => `${process.env.PUBLIC_URL}/${xref}`,
    MANAGE_OVERRIDES: (xref: string) => `${process.env.PUBLIC_URL}/${xref}/manage-overrides`,
    CORNERSTONE_TRAINING_REVIEW: (xref: string) => `${process.env.PUBLIC_URL}/${xref}/cornerstone-training-review`
};

export const ROUTES = {
    HOME: `${process.env.PUBLIC_URL}/`,
    VIEW_ERS_RECORD: `${process.env.PUBLIC_URL}/:xref`,
    MANAGE_OVERRIDES: `${process.env.PUBLIC_URL}/:xref/manage-overrides`,
    MANAGE_OVERRIDES_FUNC: (xref: string) => `${process.env.PUBLIC_URL}/${xref}/manage-overrides`,
    SEARCH_RESULTS: `${process.env.PUBLIC_URL}/search-results`,
    SEARCH_RESULTS2: `${process.env.PUBLIC_URL}/search-results2`,
    CORNERSTONE_TRAINING_REVIEW: `${process.env.PUBLIC_URL}/:xref/cornerstone-training-review`
};


export const SHIPYARD_SP_22_01_URL = "https://ora.ebnet.gdeb.com:4443/pls/APPL/!display.form?form_id=10003426885338&access_id=112902156213642&application_id=10101202541506&list_id=100074642113090";
export const MOBILE_ERS_TRAINING_GUIDE = "X:\\Eng.604\\Production_Apps\\Electronic_Desktop_Help\\" +
    "Mobile ERS Web App Training Guide.pdf";
export const WELD_ENGINEERING_WEBSITE = "https://www.ebnet.gdeb.com/homepages/departments/341/Welding_Engineering.html";
export const WELD_PROCEDURES_AND_TECHNIQUE_SHEETS = "https://www.ebnet.gdeb.com/publications/weld/";
export const AD_GROUPS_AND_ROLES_ACCESS = "https://sn.ebnet.gdeb.com/esc?id=sc_cat_item&sys_id=19d6c0e1fc37d910afc7febe60ac3a3c";
export const FABRICATION_OF_WELDED_PIPING = "https://ora.ebnet.gdeb.com/pls/APPL/!display.form?form_id=10003426885338&access_id=11290426918697&application_id=10101202541506";
export const ISSUE_AND_CONTROL_OF_CONSUMABLE_INSERT_RINGS = "https://ora.ebnet.gdeb.com/pls/APPL/!display.form?form_id=10003426885338&access_id=11290910006644&application_id=10101202541506";




