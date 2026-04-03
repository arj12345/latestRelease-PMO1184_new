import {
    P2_TACK,
    P2_WELD_ROOT_LAYER,
    P2_FIT,
    P2_PRETACK,
    WELDINT_OR_FINAL,
    P2_REFIT,
    P2_FINAL_LAYER_VT, P2_BASE_MAT_WELD_BUILD_UP, BI_METALLIC_TECH_SHEETS
} from "../../../../constants/Strings";
import { ErsDetails, ErsInfo, RoutingTypeOqe, SignatureWithOQESAndFiller, User } from "../../../../model";
import { RequiredValidations } from "../../../../model/internal/Miscellaneous";
import {DispatchType, RootState} from "../../../../redux/store";
import {ErrorsAndWarnings, ErrorType, WarningType} from "../SignRoutingStepDrawer";
import { pqsDynamicOQEValidationRequired, validateAllPQSQualifications } from "./PQSChecks";
import { SignDrawerValidationProps } from "./SignDrawerValidationProps";
import {
    selectableTechSheetQualifiedRootCorrected,
    selectedTechSheetQualifiedRefit, validateRefitOrCorrectedWelderQuals,
    validateWelderQuals,
    welderQualValidationRequired
} from "./WeldProcedureChecks";
import {micValidationRequired, validateMicsP2} from "./MicChecks";
import {validateBiMetallicPreHeat, validatePreHeatInterpass} from "./TemperatureChecks";
import {getTechSheetFromOqe, getTechSheetRevisionFromOqe, isGoodSign} from "../utils";
import {getFillersName} from "../../../../utils/signatures";
import {MapCollection} from "../../../../model/ers/Ers";
import {selectPreferences, selectUpdateCpjTestConsumable} from "../../../../redux/selectors";
import {useSelector} from "react-redux";
import {preHeat2andInterpass2Required} from "./validateP1";

export const validateP2Services = async (signValidationProps: SignDrawerValidationProps) => {

    const { userInfo, currentRouting, setErrors, setWarnings, signatureNonStructuralForm, dispatch, ersDetails, ersInfo, requiredValidations, overrides = [], isSuper, errorsAndWarnings, signatures} = signValidationProps;


    const pqsOQEsToValidate: any = pqsDynamicOQEValidationRequired(requiredValidations)
    if (pqsDynamicOQEValidationRequired(requiredValidations)) {
        await validateAllPQSQualifications(dispatch, userInfo, setErrors, pqsOQEsToValidate, signatureNonStructuralForm, setWarnings, isSuper,  errorsAndWarnings)
    }

    if (welderQualValidationRequired(requiredValidations)) {
        await validateWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, errorsAndWarnings, setWarnings, isSuper)
    }

    if (micValidationRequired(requiredValidations)){
        await validateMicsP2(dispatch, userInfo, ersDetails, setWarnings, signatureNonStructuralForm, errorsAndWarnings)
    }

    //Needed on REFIT where NEW_MATERIAL_MEMBER1 or NEW_MATERIAL_MEMBER answer equals NO
    if (selectedTechSheetQualifiedRefit(requiredValidations)) {
        await validateRefitOrCorrectedWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, true, errorsAndWarnings, setWarnings, isSuper, currentRouting)
    }

    if(selectableTechSheetQualifiedRootCorrected(requiredValidations)){
        const moreWeldingRequired = signatureNonStructuralForm.find((oqe) => oqe.oqe === "WELDING_REQUIRED" && oqe.value === "YES")
        if(moreWeldingRequired){
            await validateRefitOrCorrectedWelderQuals(dispatch, userInfo, ersDetails, setErrors, signatureNonStructuralForm, false, errorsAndWarnings, setWarnings, isSuper, currentRouting)
        }
    }
    //PMO-1184 Drop 3 This now applies to P2 as well as P1
    if (currentRouting === P2_WELD_ROOT_LAYER || currentRouting === P2_TACK || currentRouting === WELDINT_OR_FINAL || currentRouting === P2_BASE_MAT_WELD_BUILD_UP) {
        const techSheet = getTechSheetFromOqe(signatureNonStructuralForm)
        if(BI_METALLIC_TECH_SHEETS.includes(techSheet) && currentRouting != P2_BASE_MAT_WELD_BUILD_UP){
            await validateBiMetallicPreHeat(dispatch, ersInfo, setErrors, signatureNonStructuralForm, true, errorsAndWarnings, techSheet, signatures)
        }
        else{
            await validatePreHeatInterpass(dispatch, ersInfo, setErrors, signatureNonStructuralForm, true, errorsAndWarnings, techSheet)
        }
    }

}

export const validateP2 = (ersDetails: ErsDetails, ersInfo: ErsInfo, signatures: SignatureWithOQESAndFiller[], currentRouting: string, signatureType: string,
    oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean,
    requiredValidations: RequiredValidations[], signatureNonStructuralForm: RoutingTypeOqe[], errorsAndWarnings: ErrorsAndWarnings,
    userInfo: User, currentLayer: string, consInsData: any[], isJointButtWeld: boolean) => {

    if(currentRouting === P2_TACK || currentRouting === P2_WELD_ROOT_LAYER || currentRouting === WELDINT_OR_FINAL || currentRouting === P2_BASE_MAT_WELD_BUILD_UP){
        if(oqe.oqe === "FILLERS_COLLECTION"){
            fillerMaterialSizeFormatCheck(oqe, errorsAndWarnings, setErrors, setWarnings, isSuper)
            validateFillerCollectionTypesAndSizes(signatureNonStructuralForm, ersDetails, setErrors, errorsAndWarnings, setWarnings, isSuper, currentRouting, consInsData, isJointButtWeld)
        }
        if(oqe.oqe === "WELD_PROCESS"){
            validateWeldProcess(oqe, signatureNonStructuralForm, setErrors, errorsAndWarnings, ersDetails)
        }
    }
    //PMO-1184 Drop 3 For bimetallic cases, we will be calling a service for the preheat checks, we will call a front end check on the interpass here
    if(oqe.oqe === "INTERPASS_1" || oqe.oqe === "INTERPASS_2") {
        const techSheet = getTechSheetFromOqe(signatureNonStructuralForm)
        if (BI_METALLIC_TECH_SHEETS.includes(techSheet) && currentRouting != P2_BASE_MAT_WELD_BUILD_UP) {
            validateBiMetallicInterpass(oqe, errorsAndWarnings, setErrors, ersInfo, techSheet)
        }
    }
    if(currentRouting === P2_FINAL_LAYER_VT){
        finalIdAccessibleCheck(oqe, errorsAndWarnings, setErrors, setWarnings, isSuper)
    }
    //PMO-1184 Drop 3 For weld int or final we now need to check to see that the FINAL_LAYER oqe question is consistently answered for every sign on a layer
    if(currentRouting === WELDINT_OR_FINAL && oqe.oqe === "FINAL_LAYER"){
        checkForFinalLayerConsistency(oqe, signatures, currentLayer, errorsAndWarnings, setErrors)
    }
    if (currentRouting === P2_TACK || currentRouting === P2_WELD_ROOT_LAYER || currentRouting === WELDINT_OR_FINAL) {
        preHeat2andInterpass2Required(ersInfo, signatureType, oqe, setErrors, errorsAndWarnings, signatureNonStructuralForm)
    }

}

const validateBiMetallicInterpass = (oqe: RoutingTypeOqe, errorsAndWarnings: ErrorsAndWarnings, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, ersInfo: ErsInfo, techSheet: string) => {

    //If we are validating INTERPASS 1 grab the jiMaterial 1 (formerly called ufMatl), else grab jiMaterial 2
    const jiMaterial = oqe.oqe === "INTERPASS_1" ? ersInfo.ufMatlType1 : ersInfo.ufMatlType2

    //For all cases besides the special cases defined below, the maximum interpass is 300
    let interpassMax = 300

    // For YD6E01, YD6E02, YD6H05, if jiMaterial is NiCu then interpass max is 200, else it is 300
    if(techSheet && (techSheet.trim() === "YD6E01" || techSheet.trim() === "YD6E02" || techSheet.trim() === "YD6H05")){
        if(jiMaterial && (jiMaterial.trim().toUpperCase() === "NICU")){
            interpassMax = 200
        }
    } //For YE0E02, YE0H03, YE0H04 if jiMaterial is CuNi then interpass max is 150, else it is 300
    else if(techSheet && (techSheet.trim() === "YE0E02" || techSheet.trim() === "YE0H03" || techSheet.trim() === "YE0H04")){
        if(jiMaterial && (jiMaterial.trim().toUpperCase() === "CUNI")){
            interpassMax = 150
        }
    }

    if(oqe.value && (oqe.value > interpassMax)){
        errorsAndWarnings.errors = true;
        setErrors((prev) => ({ ...prev, [oqe.oqe]: `Value exceeds the maximum interpass temp of ${interpassMax}` }));
    }

}

export const checkForFinalLayerConsistency = (oqe: RoutingTypeOqe, signatures: SignatureWithOQESAndFiller[], currentLayer: string, errorsAndWarnings: ErrorsAndWarnings, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>) => {
    // This will retrieve and previous signs from this layer that are valid and not kicked. That now includes partials for WELD I/F
    const previousSignsForLayer = signatures.filter((s) => s.signature.subRoute === parseInt(currentLayer) && isGoodSign(s.signature))

    for(let signature of previousSignsForLayer){
        const finalLayerOqe = signature.oqesCollection.find((o) => o.name === "FINAL_LAYER")

        if(finalLayerOqe?.value !== oqe.value){
            errorsAndWarnings.errors = true;
            setErrors((prev) => ({ ...prev, ["FINAL_LAYER"]: `Previous users on this layer did not have the same answer. Answers must be consistent throughout a layer` }));
        }
    }
}

export const finalIdAccessibleCheck = (oqe: RoutingTypeOqe, errorsAndWarnings: ErrorsAndWarnings, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean) => {
    if(oqe.oqe === "FINAL_ID_PERCENTAGE"){
        if(oqe?.value){
            const oqeAsInt = parseInt(oqe.value)
            //Convert value to a number and see if it is between 0 and 100 percent.  Error if not true
            if (!(oqeAsInt >= 0 && oqeAsInt <= 100)) {
                if(isSuper){
                    errorsAndWarnings.warnings = true;
                    setWarnings((prev) => ({ ...prev, ["FINAL_ID_PERCENTAGE"]: `${oqe.value} is not an acceptable Final ID Accessible value between 0-100` }));
                }
                else{
                    errorsAndWarnings.errors = true;
                    setErrors((prev) => ({ ...prev, ["FINAL_ID_PERCENTAGE"]: `${oqe.value} is not an acceptable Final ID Accessible value between 0-100` }));
                }
            }
        }
    }
}

interface OqeAndValue {
    oqeName: string,
    oqeValue: string
}

const filterDataBasedOnRouteJointTypeTechSheet = (currentRouting: string, consInsData: any[], isJointButtWeld: boolean, techSheet: string, techSheetRev: string) =>{

    let filteredConsInsData: any[] = []

    // The consInsData we have at this level has data for every selected technique sheet on the xref. We need to loop through and find the entries for the tech sheet rev combo
    // we selected in the sign drawer. Each time we find one add it to the filteredConsInsData variable above
    for(const data of consInsData){

        let tableData: any[] = data.eb7hel3tabledata
        tableData = tableData.filter((c) => c.weldtechsheet?.trim() === techSheet && c.weldrev?.trim() === techSheetRev)
        if(tableData?.length>0){
            tableData.forEach((i) => filteredConsInsData.push(i))
        }

    }

    if(isJointButtWeld){
        //If XREF is Butt Weld (WB) then for TACK and ROOT routings check on values filtered from service by "pipeweldpass": "INSERT    "
        if(currentRouting === P2_TACK || currentRouting === P2_WELD_ROOT_LAYER){
            filteredConsInsData = filteredConsInsData.filter((c) => c.pipeweldpass?.trim() === "INSERT")
        }
        //If XREF is Butt Weld (WB) then for WELD I/F and BASE MATERIAL WELD BUILD-UP routings check on values filtered from service by "pipeweldpass": "REMAINDER  "
        if(currentRouting === WELDINT_OR_FINAL || currentRouting === P2_BASE_MAT_WELD_BUILD_UP){
            filteredConsInsData = filteredConsInsData.filter((c) => c.pipeweldpass?.trim() === "REMAINDER")
        }

    }
    //If XREF is Not Butt Weld (e.g. Socket Weld, WS) then use unique sets for the following values returned "weldconsumable": "308L-16   " "weldwiresize": "0.094", no filtering needed for this scenario

    return filteredConsInsData
}

//PMO-1184 Drop 3 When the user selects a Weld Process we need to check against the weld procedure they selected in the sign drawer to make sure it is an exact match
export function validateWeldProcess(oqe: RoutingTypeOqe, signatureNonStructuralForm: RoutingTypeOqe[], setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings, ersDetails: ErsDetails){

    // Get all of the weld procedures
    const weldProcs = ersDetails?.weldProcs

    // Get the technique sheet and rev from the TECH_SHEET_USED oqe
    const techniqueSheet = getTechSheetFromOqe(signatureNonStructuralForm)
    const techniqueSheetRev = getTechSheetRevisionFromOqe(signatureNonStructuralForm)

    // Get the specific weld proc that matches what is in the sign drawer, then grab the weld process (wp_proc) off of it
    const weldProcess = weldProcs?.find((p) => (p.wp_tech_sht?.trim() === techniqueSheet && p.wp_revision?.trim() === techniqueSheetRev))?.wp_proc?.trim()

    // Added a step to normalize the weld process, alot of times we found there were 2 spaces like "GTA  A" and that breaks our compare. So we will be replacing all double spaces with a single space
    const weldProcessNormalized = weldProcess?.replace(/\s+/g, ' ')

    // If our weld process oqe does not match up with the weld process from the tech sheet, it is an error
    if(oqe.value !== weldProcessNormalized){
        errorsAndWarnings.errors = true;
        setErrors((prev) => ({ ...prev, [oqe.oqe]: "The weld process entered does not match the selected weld technique sheet. Please verify the weld process and alert Supervision of the issue prior to proceeding." }));
    }

}

export function validateFillerCollectionTypesAndSizes(signatureNonStructuralForm: RoutingTypeOqe[], ersDetails: ErsDetails, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, currentRouting: string, consInsData: any[], isJointButtWeld: boolean){
    let fillerMaterials: OqeAndValue[] = []
    let fillerSizes: OqeAndValue[] = []

    const fillersCollectionOqeValue = signatureNonStructuralForm.find((oqe) => oqe.oqe === "FILLERS_COLLECTION" && oqe.value)?.value as MapCollection

    const techniqueSheet = getTechSheetFromOqe(signatureNonStructuralForm)
    const techniqueSheetRev = getTechSheetRevisionFromOqe(signatureNonStructuralForm)

    Object.values(fillersCollectionOqeValue).forEach((oqeFillerSet)=> {
        const fillerMatType = oqeFillerSet.FillerMatType
        const fillerMatSize = oqeFillerSet.FillerMatSize
        const counter = oqeFillerSet.Counter

        if(fillerMatType){
            fillerMaterials.push({oqeName: getFillersName(counter.toString(), "Type"), oqeValue: fillerMatType})
        }
        if(fillerMatSize){
            fillerSizes.push({oqeName: getFillersName(counter.toString(), "Size"), oqeValue: fillerMatSize})
        }
    })

    if(fillerMaterials.length > 0 || fillerSizes.length > 0){

        const validConsumableInserts = new Set()
        const validInsertSizes = new Set()

        const consInsDataFiltered = filterDataBasedOnRouteJointTypeTechSheet(currentRouting, consInsData, isJointButtWeld, techniqueSheet, techniqueSheetRev)

        if(consInsDataFiltered?.length>0){
            consInsDataFiltered.forEach((cons) => {
                if(isJointButtWeld){
                    if(cons.weldwiresize?.trim() && parseFloat(cons.weldwiresize?.trim()) !== 0){
                        validInsertSizes.add(cons.weldwiresize?.trim())
                    }
                    if(cons.wiresize2?.trim() && parseFloat(cons.wiresize2?.trim()) !== 0){
                        validInsertSizes.add(cons.wiresize2?.trim())
                    }
                    if(cons.wiresize3?.trim() && parseFloat(cons.wiresize3?.trim()) !== 0){
                        validInsertSizes.add(cons.wiresize3?.trim())
                    }
                    // For Tack and ROOT check on values for insertsize, weldwiresize, wiresize2, wiresize3 for filler size
                    // use inserttype for filler type validation
                    if(currentRouting === P2_TACK || currentRouting === P2_WELD_ROOT_LAYER){
                        if(cons.insertsize?.trim() && parseFloat(cons.insertsize?.trim()) !== 0){
                            validInsertSizes.add(cons.insertsize?.trim())
                        }

                        if(cons.inserttype?.trim()){
                            validConsumableInserts.add(cons.inserttype?.trim())
                        }
                    }
                    // For WELD I/F and BASE MAT WELD BUILD UP check on values for weldwiresize, wiresize2, wiresize3 for valid filler sizes
                    // use weldconsumable for filler type validation
                    if(currentRouting === WELDINT_OR_FINAL || currentRouting === P2_BASE_MAT_WELD_BUILD_UP){
                        if(cons.weldconsumable?.trim()){
                            validConsumableInserts.add(cons.weldconsumable?.trim())
                        }
                    }
                }
                else{
                    if(cons.weldwiresize?.trim() && parseFloat(cons.weldwiresize?.trim()) !== 0){
                        validInsertSizes.add(cons.weldwiresize?.trim())
                    }
                    if(cons.weldconsumable?.trim()){
                        validConsumableInserts.add(cons.weldconsumable?.trim())
                    }
                }

            })

            for(let fillerMat of fillerMaterials){
                if(!validConsumableInserts.has(fillerMat.oqeValue?.trim())){
                    errorsAndWarnings.warnings=true
                    setWarnings((prev) => ({ ...prev, [fillerMat.oqeName]: `Consumable Insert Material Type ${fillerMat.oqeValue?.trim()} entered is invalid. Valid Consumable Insert Material Types: ${Array.from(validConsumableInserts).join(', ')}` }));
                }
            }

            for(let fillerSize of fillerSizes){
                if(!validInsertSizes.has(fillerSize.oqeValue?.trim())){
                    errorsAndWarnings.warnings=true
                    setWarnings((prev) => ({ ...prev, [fillerSize.oqeName]: `Consumable Insert Size ${fillerSize.oqeValue?.trim()} entered is invalid. Valid Consumable Insert Sizes: ${Array.from(validInsertSizes).join(', ')}` }));

                }
            }
        }
        else{
            errorsAndWarnings.warnings=true
            setWarnings((prev) => ({ ...prev, ["FILLER_TYPE_SIZE_WARNING"]: `No Valid Insert Material Types or Sizes found for the selected tech sheet and rev` }));
        }




    }


}

export function validateInsertTypesAndSizes(signatureNonStructuralForm: RoutingTypeOqe[], ersDetails: ErsDetails, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, currentRouting: string, consInsData: any[]){

    let insertMaterials: OqeAndValue[] = []
    let insertSizes: OqeAndValue[] = []

    const insertMaterialsOqeValue = signatureNonStructuralForm.find((oqe) => oqe.oqe === "INSERT_MATERIAL_TYPE" && oqe.value)?.value

    if(insertMaterialsOqeValue){
        insertMaterials.push({oqeName: "INSERT_MATERIAL_TYPE", oqeValue: insertMaterialsOqeValue})
    }

    const insertSizesOqeValue = signatureNonStructuralForm.find((oqe) => oqe.oqe === "INSERT_SIZE" && oqe.value)?.value

    if(insertSizesOqeValue){
        insertSizes.push({oqeName: "INSERT_SIZE", oqeValue: insertSizesOqeValue})
    }

    if (insertMaterials.length > 0 || insertSizes.length > 0) {

        let weldProcs = currentRouting === P2_TACK ? ersDetails?.weldProcs?.filter(weldProcedure => (weldProcedure.wp_selected === "S" || weldProcedure.wp_selected === "M")) : ersDetails.weldProcs

        if(weldProcs?.length && !(weldProcs.find((proc) => proc.wp_tech_sht.trim().toUpperCase() === "NO PROC"))){ // if there are weld procs and NONE of them are NO PROC
            const validConsumableInserts = new Set()
            const validInsertSizes = new Set()

            consInsData.forEach((cons) => {
                cons?.eb7hel3tabledata?.forEach((tableData: any) => {
                    if(tableData?.inserttype?.trim()){
                        validConsumableInserts.add(tableData?.inserttype?.trim())
                    }
                    if(tableData?.insertsize?.trim()){
                        validInsertSizes.add(tableData?.insertsize?.trim())
                    }
                })
            })

            if(!validConsumableInserts.has(insertMaterialsOqeValue?.trim())){
                errorsAndWarnings.warnings=true
                insertMaterials.forEach((insert) => {
                    setWarnings((prev) => ({ ...prev, ["INSERT_TYPE_WARNING"]: `Consumable Insert Material Type ${insert.oqeValue} entered is invalid. Valid Consumable Insert Material Types: ${Array.from(validConsumableInserts).join(', ')}` }));
                })
            }

            if(!validInsertSizes.has(insertSizesOqeValue?.trim())){
                errorsAndWarnings.warnings=true
                insertSizes.forEach((insert) => {
                    setWarnings((prev) => ({ ...prev, ["INSERT_SIZE_WARNING"]: `Consumable Insert Size ${insert.oqeValue} entered is invalid. Valid Consumable Insert Sizes: ${Array.from(validInsertSizes).join(', ')}` }));
                })
            }

        }
        else{
            errorsAndWarnings.warnings=true
            setWarnings((prev) => ({ ...prev, ["INSERT_TYPE_SIZE_WARNING"]: "No Weld Procedures to validate Consumable Insert Material Type and Insert Size. Check to see if one was selected (ACT = 'S' or 'M')" }));
        }


    }

}

export const correctedOqeChecks = (signatureNonStructuralForm: RoutingTypeOqe[],  setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, errorsAndWarnings: ErrorsAndWarnings, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean) => {
    let moreWeldingRequired = "";
    let excavation = "";

    let oqe

    for (oqe of signatureNonStructuralForm) {
        if (oqe.oqe === "WELDING_REQUIRED") {
            moreWeldingRequired = oqe.value;
        }
        else if (oqe.oqe === "5XVT_EXCAVATION") {
            excavation = oqe.value;
        }
    }

    if (moreWeldingRequired === "YES" && excavation === "NO") {
        if(isSuper){
            errorsAndWarnings.warnings = true;
            setWarnings((prev) => ({ ...prev, ["5XVT_EXCAVATION"]: "If more welding is required, 5XVT Excavation must be performed" }));
        }
        else{
            errorsAndWarnings.errors = true;
            setErrors((prev) => ({ ...prev, ["5XVT_EXCAVATION"]: "If more welding is required, 5XVT Excavation must be performed" }));
        }
    }
    else if (moreWeldingRequired === "NO" && excavation === "YES") {
        if(isSuper){
            errorsAndWarnings.warnings = true;
            setWarnings((prev) => ({ ...prev, ["5XVT_EXCAVATION"]: "5XVT Excavation can only be selected as 'Yes' if more welding is required" }));
        }
        else{
            errorsAndWarnings.errors = true;
            setErrors((prev) => ({ ...prev, ["5XVT_EXCAVATION"]: "5XVT Excavation can only be selected as 'Yes' if more welding is required" }));
        }
    }

}


export const fillerMaterialSizeFormatCheck = (oqe: RoutingTypeOqe, errorsAndWarnings: ErrorsAndWarnings, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean) => {
    if(oqe.oqe === "FILLERS_COLLECTION" && oqe?.value){
        const value = oqe.value as MapCollection
        Object.values(value).forEach((oqeFillerSet)=> {
            const fillerMatSize = oqeFillerSet.FillerMatSize
            const collectionCount = oqeFillerSet.Counter

            if(fillerMatSize){
                const numValue = parseFloat(fillerMatSize)
                const isValidFormat = /^\d\.\d{3}$/.test(fillerMatSize.trim())
                const isValidRange = !isNaN(numValue) && numValue >= 0.001 && numValue <= 9.999 && isValidFormat

                if(!isValidRange || !isValidFormat){
                    if(isSuper){
                        errorsAndWarnings.warnings = true;
                        //For the warning added "_Format" to the end of the key name, so it does not conflict with the other filler mat size warnings
                        setWarnings((prev) => ({ ...prev, [getFillersName(collectionCount.toString(), "Size") + "_Format"]: `Material Size for Filler ${collectionCount.toString()} must be in format X.XXX (0.001 - 9.999)` }));
                    }
                    else{
                        errorsAndWarnings.errors = true;
                        setErrors((prev) => ({ ...prev, [getFillersName(collectionCount.toString(), "Size")]: `Filler Material Size must be in format X.XXX (0.001 - 9.999)` }));
                    }
                }
            }
        })
    }
}


