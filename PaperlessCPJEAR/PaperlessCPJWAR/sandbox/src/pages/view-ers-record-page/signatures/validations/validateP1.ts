import {
    P1_FIT,
    P1_RT_KICK_CORRECTED,
    P1_TACK,
    P1_WELD_ENG_REQ_OQE,
    P1_WELDROOT,
    WELDINT_OR_FINAL
} from "../../../../constants/Strings";
import {ErsDetails, ErsInfo, RoutingTypeOqe, SignatureWithOQESAndFiller, User} from "../../../../model";
import {ErrorsAndWarnings, ErrorType, WarningType} from "../SignRoutingStepDrawer";
import { pqsDynamicOQEValidationRequired, validateAllPQSQualifications } from "./PQSChecks";
import { SignDrawerValidationProps } from "./SignDrawerValidationProps";
import { validatePreHeatInterpass } from "./TemperatureChecks";
import {
    selectableTechSheetQualifiedRootCorrected,
    selectedTechSheetQualifiedRefit,
    validateRefitOrCorrectedWelderQuals,
    validateWelderQuals,
    welderQualValidationRequired
} from "./WeldProcedureChecks";
import {micValidationRequired, validateMicsP1, validateMicsP2} from "./MicChecks";
import {checkForWeldEngOverride} from "../../../../utils/overrides";
import {Override} from "../../../../model/internal/Miscellaneous";
import {UserInfo} from "os";
import {checkForFinalLayerConsistency} from "./validateP2";
import {getTechSheetFromOqe} from "../utils";

export const validateP1Services = async (signValidationProps: SignDrawerValidationProps) => {

    const { userInfo, currentRouting, setErrors, setWarnings, signatureNonStructuralForm, dispatch, ersDetails, ersInfo, requiredValidations, overrides = [], isSuper, errorsAndWarnings } = signValidationProps;

    const pqsOQEsToValidate: any = pqsDynamicOQEValidationRequired(requiredValidations)
    if (pqsDynamicOQEValidationRequired(requiredValidations)) {
        await validateAllPQSQualifications(dispatch, userInfo, setErrors, pqsOQEsToValidate, signatureNonStructuralForm, setWarnings, isSuper, errorsAndWarnings)
    }

    if (welderQualValidationRequired(requiredValidations)) {
        await validateWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, errorsAndWarnings, setWarnings, isSuper)
    }

    if (micValidationRequired(requiredValidations)){
        await validateMicsP1(dispatch, userInfo, ersDetails, setWarnings, setErrors, signatureNonStructuralForm, currentRouting, overrides, isSuper, errorsAndWarnings)
    }

    //Needed on REFIT where NEW_MATERIAL_MEMBER1 or NEW_MATERIAL_MEMBER answer equals NO
    if (selectedTechSheetQualifiedRefit(requiredValidations)) {
        await validateRefitOrCorrectedWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, true, errorsAndWarnings, setWarnings, isSuper, currentRouting)
    }

    if (currentRouting === P1_WELDROOT || currentRouting === P1_TACK || currentRouting === WELDINT_OR_FINAL) {
        const techSheet = getTechSheetFromOqe(signatureNonStructuralForm)
        await validatePreHeatInterpass(dispatch, ersInfo, setErrors, signatureNonStructuralForm, true, errorsAndWarnings, techSheet)
    }

    if(selectableTechSheetQualifiedRootCorrected(requiredValidations)){
        const moreWeldingRequired = signatureNonStructuralForm.find((oqe) => oqe.oqe === "WELDING_REQUIRED" && oqe.value === "YES")
        if(moreWeldingRequired){
            await validateRefitOrCorrectedWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, false, errorsAndWarnings, setWarnings, isSuper, currentRouting)
        }
    }

}

export const validateP1 = (ersDetails: ErsDetails, ersInfo: ErsInfo, currentRouting: string, signatureType: string, oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, overrides: Override[], userInfo: User, errorsAndWarnings: ErrorsAndWarnings, signatureNonStructuralForm: RoutingTypeOqe[], currentLayer: string, signatures: SignatureWithOQESAndFiller[]) => {

    if (currentRouting === P1_FIT) {
        fitErrors(ersDetails, signatureType, oqe, setErrors, setWarnings, isSuper, errorsAndWarnings);
    }

    if (currentRouting === P1_TACK || currentRouting === P1_WELDROOT || currentRouting === WELDINT_OR_FINAL) {
        preHeat2andInterpass2Required(ersInfo, signatureType, oqe, setErrors, errorsAndWarnings, signatureNonStructuralForm);

        if(oqe.oqe === "WELD_PROCESS"){
            if(oqe?.value){
                validateWeldProcessAgainstSelectedProcs(oqe?.value, ersDetails, setErrors, setWarnings, isSuper, errorsAndWarnings)
            }
        }
    }

    if(currentRouting === P1_RT_KICK_CORRECTED){
        weldEngineeringErrors(currentRouting, oqe, overrides, userInfo, setErrors, errorsAndWarnings)
        validateBlendRequired(oqe, setErrors, setWarnings, isSuper, errorsAndWarnings, signatureNonStructuralForm)
    }

    //PMO-1184 Drop 3 For weld int or final we now need to check to see that the FINAL_LAYER oqe question is consistently answered for every sign on a layer
    if(currentRouting === WELDINT_OR_FINAL && oqe.oqe === "FINAL_LAYER"){
        checkForFinalLayerConsistency(oqe, signatures, currentLayer, errorsAndWarnings, setErrors)
    }

}

const validateBlendRequired = (oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings, signatureNonStructuralForm: RoutingTypeOqe[]) =>{
    if(oqe.oqe === 'BLEND_COMPLETE'){
        const blendRequiredOqe = signatureNonStructuralForm.find((oqe) => oqe.oqe === 'BLEND_REQUIRED');

        if(oqe.value === "NO" && blendRequiredOqe?.value === "YES"){
            if(isSuper){
                errorsAndWarnings.warnings = true;
                setWarnings((prev) => ({ ...prev, ["BLEND_COMPLETE"]: "If blend is required, you cannot sign off until blend is complete." }));
            }
            else{
                errorsAndWarnings.errors = true;
                setErrors((prev) => ({ ...prev, ["BLEND_COMPLETE"]: "If blend is required, you cannot sign off until blend is complete." }));
            }
        }
    }

}

const validateWeldProcessAgainstSelectedProcs = (weldProcess: string, ersDetails: ErsDetails, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings) => {
    let proc
    let matchFound = false
    let selectedWeldProcFound = false

    const weldProcedures = ersDetails.weldProcs || []

    for(proc of weldProcedures){

        const selectedValue = proc.wp_selected


        if(selectedValue === "M" || selectedValue === "S"){
            selectedWeldProcFound = true
            const procedureValue = proc.wp_proc

            if(procedureValue){
                if(weldProcess.trim() === procedureValue.trim()){
                    matchFound = true
                    break
                }
            }
        }
    }

    if(!selectedWeldProcFound){
        if(isSuper){
            errorsAndWarnings.warnings = true;
            setWarnings((prev) => ({ ...prev, ["WELD_PROCESS"]: "No Weld Procedures to validate Weld Process " + weldProcess + " against. Check to see if one was selected (ACT = 'S' or 'M')" }));
        }
        else{
            errorsAndWarnings.errors = true;
            setErrors((prev) => ({ ...prev, ["WELD_PROCESS"]: "No Weld Procedures to validate Weld Process " + weldProcess + " against. Check to see if one was selected (ACT = 'S' or 'M')" }));
        }
    }
    else if(!matchFound){
        if(isSuper){
            errorsAndWarnings.warnings = true;
            setWarnings((prev) => ({ ...prev, ["WELD_PROCESS"]: "The Weld Process " + weldProcess + " does not match up with any of the selected Weld Procedures." }));
        }
        else{
            errorsAndWarnings.errors = true;
            setErrors((prev) => ({ ...prev, ["WELD_PROCESS"]: "The Weld Process " + weldProcess + " does not match up with any of the selected Weld Procedures." }));
        }
    }
}

export const weldEngineeringErrors = (currentRouting: string, oqe: RoutingTypeOqe, overrides: Override[], userInfo: User, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings) => {

    if(oqe.oqe === P1_WELD_ENG_REQ_OQE){
        if(oqe.value === "YES"){
            //Engineering override required
            if(!checkForWeldEngOverride(userInfo.badge, currentRouting, overrides)){
                //No Welding Engineering authorization exists
                setErrors((prev) => ({ ...prev, [oqe.oqe]: 'A Welding Engineering authorization override is required' }));
                errorsAndWarnings.errors = true;
                errorsAndWarnings.superUserStop = true
            }
        }
    }

}

export const fitErrors = (ersDetails: ErsDetails, signatureType: string, oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings) => {

    if (signatureType === 'Sign' && oqe.oqe === 'DRAWING_REV') {
        if (ersDetails.rev.trim().toUpperCase() !== oqe.value.toUpperCase())

            if(isSuper){
                errorsAndWarnings.warnings = true;
                setWarnings((prev) => ({ ...prev, [oqe.oqe]: 'Drawing Rev must match' }));
            }
            else{
                errorsAndWarnings.errors = true;
                setErrors((prev) => ({ ...prev, [oqe.oqe]: 'Drawing Rev must match' }));
            }
    }

};

const HY_SPECIFIC_MATERIALS = ["HY-100", "HY-100C", "HY-100m", "HY-130", "HY-80", "HY-80C"];

//PMO-1184 Drop 3 Check to see if pre heat 2 and interpass 2 are required based on HY material types
export const preHeat2andInterpass2Required = (ersInfo: ErsInfo, signatureType: string, oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings, signatureNonStructuralForm: RoutingTypeOqe[]) => {

    if (signatureType === 'Sign' && (oqe.oqe === 'PRE_HEAT_2' || oqe.oqe === "INTERPASS_2")) {
        const materialType1 = ersInfo?.ufMatlType1;
        const materialType2 = ersInfo?.ufMatlType2;

        //Get the oqe value from the sign drawer (either PRE_HEAT_2 or INTERPASS_2 depending on what oqe we are on)
        const oqeValue = signatureNonStructuralForm.find(o => o.oqe === oqe.oqe)?.value

        const mat1IsSpecificHY = HY_SPECIFIC_MATERIALS.includes(materialType1);
        const mat2IsSpecificHY = HY_SPECIFIC_MATERIALS.includes(materialType2);

        //If one material on the xref is HY specific and the other is not HY, then the oqe is required
        const shouldRequire = (mat1IsSpecificHY && !materialType2?.startsWith("HY")) ||
                              (mat2IsSpecificHY && !materialType1?.startsWith("HY"));

        if (shouldRequire && !oqeValue) {
            const errorString = oqe.oqe === 'PRE_HEAT_2' ? "Pre-Heat 2" : "Interpass 2"
            setErrors((prev) => ({ ...prev, [oqe.oqe]: `${errorString} required when material is HY` }));
            errorsAndWarnings.errors = true;
            errorsAndWarnings.superUserStop = true
        }
    }
};
