import { AlertDialogProps } from "@d604/origin-ui";
import { ErrorCode, Log } from "../../../model";
import { insertLog } from "../../actions";
import { DispatchType } from "../../store";
import { BUDDYCHECK, P2_BASE_MAT_WELD_BUILD_UP, P2_CORRECT_RECORD, P2_FINAL_LAYER_VT, P2_FIT, P2_GRADE_A, P2_RECORDS_REVIEW, P2_REFIT, P2_REFIT_BASE_MAT_5X_VT, P2_ROOT_LAYER_5XVT, P2_TACK, P2_WELD_ROOT_LAYER, PROCESS_TYPES, WELDINT_OR_FINAL } from "../../../constants/Strings";

export function processErrorByCodeAndLog(dispatch: DispatchType, alertDialogProps: AlertDialogProps, allErrorCodes: ErrorCode[], code: string, logEntry: Log) {

    const errorCode = getErrorByCode(allErrorCodes, code)

    alertDialogProps.title = `Error Code ${code}`;
    alertDialogProps.message = errorCode?.description;

    if (errorCode?.status === "LOG") {
        logEntry.errorCode = errorCode?.code
        logEntry.description = errorCode?.description
        logEntry.priority = errorCode?.priority
        logEntry.type = errorCode?.type

        handleInsertLog(dispatch, errorCode, logEntry)
    }
}

export const getErrorByCode = (allErrorCodes: ErrorCode[], code: string) => {

    return allErrorCodes?.filter((rec: ErrorCode) => rec?.code === code)[0];
}

export const getErrorCodeDescription = (allErrorCodes: ErrorCode[], code: string) => {

    const errorCode = allErrorCodes?.filter((rec: ErrorCode) => rec?.code === code)[0];

    return errorCode ? errorCode?.description : "Error code was not found."
}

export const getUnauthorizedErrorCode = (signType: string, routingName: string, processType: string) => {
    let unauthorizedErrorCode = "MCPJ2000"; //Default for P2 unauthorized user

    switch (processType) {
        case PROCESS_TYPES.P2:
            switch (routingName) {
                case P2_REFIT:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2055`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2055`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2055`;
                            break;
                    }
                    break;
                case P2_REFIT_BASE_MAT_5X_VT:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2057`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2058`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2059`;
                            break;
                    }
                    break;
                case P2_BASE_MAT_WELD_BUILD_UP:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2063`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2064`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2065`;
                            break;
                    }
                    break;
                case P2_FIT:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2003`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2004`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2005`;
                            break;
                    }
                    break;
                case P2_GRADE_A:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2007`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2008`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2009`;
                            break;
                    }
                    break;
                case P2_TACK:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2016`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2017`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2018`;
                            break;
                    }
                    break;
                case BUDDYCHECK:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2021`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2022`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2023`;
                            break;
                    }
                    break;
                case P2_WELD_ROOT_LAYER:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2029`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2030`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2031`;
                            break;
                    }
                    break;
                case P2_ROOT_LAYER_5XVT:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2033`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2034`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2035`;
                            break;
                    }
                    break;
                case WELDINT_OR_FINAL:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2046`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2047`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2048`;
                            break;
                    }
                    break;
                case P2_FINAL_LAYER_VT:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2050`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2051`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2052`;
                            break;
                    }
                    break;
                case P2_RECORDS_REVIEW:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                    }
                    break;
                case P2_CORRECT_RECORD:
                    switch (signType) {
                        case "Sign":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                        case "Partial":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                        case "Kick":
                            unauthorizedErrorCode = `MCPJP2XXX`;
                            break;
                    }
                    break;
            }
            break;

        default:
            break;
    }
    return unauthorizedErrorCode;
};

const handleInsertLog = (dispatch: DispatchType, errorCode: ErrorCode, logEntry: Log) => {
    dispatch(insertLog(
        {
            cancelTokenSource: null,
            onSuccess: () => {
                console.log(`Log inserted successfully for error code: ${errorCode}`);
            },
            onError: () => {
                console.error(`Failed to insert log for error code ${errorCode}:`);
            }
        },
        logEntry
    )).catch((Error) => {
        //Catch unknown errors.  e.g.  400 response due to too many chars in Desription that goes over the char limits of DB.  value too large for column.
    });
};