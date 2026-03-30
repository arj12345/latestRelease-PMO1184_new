import {AlertProps} from "@d604/origin-ui";
import {ValidateCpjPqsParameters} from "../../model/ers/Ers";
import {validateCpjPqs} from "../../redux/actions";
import {DispatchType} from "../../redux/store";

export function dispatch278PQSCheckP2(dispatch: DispatchType, badge: string, handleAddAlert: (alert: AlertProps) => void) {

    const payload: ValidateCpjPqsParameters = {
        badge: badge,
        leadtrade: "000",
        qualidlist: [
            {
                qualid: "278F",
                attribute: "3"
            }
        ]
    }

    dispatch(validateCpjPqs({ forceRefresh: true, cancelTokenSource: null }, payload, false))
        .then((response: any) => {
            if (response?.isqualifiedoutput?.isqualifiedlist[0]?.isqualified == false) {
                handleAddAlert({
                    severity: 'warning',
                    key: "PQS 278F Not Qualified",
                    title: "You're not authorized to sign!",
                    message: `It appears that your MIL-STD-278F (PQS 278) qualification date is more than 3 years past the current date. You won't be able to sign this record.`
                })
            }
        })
        .catch((e: any) => {
            const errorResponse = e?.response?.data?.responseMsg || e?.message
            let title = ""
            let message = ""
            let error = false
            if (errorResponse === "null: BADGE ID NOT ON DATABASE.") {
                title = "You're not authorized to sign!"
                message = `It appears that Badge Number ${badge} doesn't exist in the Personnel Qualification System (PQS). You won't be able to sign for this record until this issue is resolved.`
            } else {
                title = "This record can't be worked!"
                message = "There was a problem validating your MIL-STD-278F (PQS 278) credentials in the Personnel Qualification System (PQS). Please wait a few minutes and try refreshing this page. If this issue persists please contact Production Support at 860-433-LUNG (5864)."
                error = true
            }

            handleAddAlert({
                severity: error ? "error" : "warning",
                key: "PQS 278F Not Qualified",
                title: title,
                message: message
            })
        })
}
