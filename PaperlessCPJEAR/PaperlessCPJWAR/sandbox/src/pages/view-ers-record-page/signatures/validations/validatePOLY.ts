import {NQCE, NQCI, P2_FIT, POLY_LAYER, POLY_PRE} from "../../../../constants/Strings";
import {ErsDetails, PolyInstallRequirements, RoutingTypeOqe, SignatureWithOQESAndFiller} from "../../../../model";
import {ErrorsAndWarnings, ErrorType, WarningType} from "../SignRoutingStepDrawer";
import { SignDrawerValidationProps } from "./SignDrawerValidationProps";
import {PolySummaryThicknessData, Totals} from "../../../../model/internal/Miscellaneous";
import {isGoodSign} from "../utils";


export const validatePolyServices = async (signValidationProps: SignDrawerValidationProps) => {

    const { userInfo, currentRouting, setErrors, signatureNonStructuralForm, dispatch, ersDetails, ersInfo, requiredValidations, overrides = [], isSuper, errorsAndWarnings } = signValidationProps;

    //TODO: Add all Poly Service related validations here

}

export const validatePOLY = (ersDetails: ErsDetails, signatures: SignatureWithOQESAndFiller[], currentRouting: string, signatureType: string, oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, bayDesignReqs: PolyInstallRequirements | null, errorsAndWarnings: ErrorsAndWarnings, thicknessSummaryData: PolySummaryThicknessData | null, signatureNonStructuralForm: RoutingTypeOqe[]) => {

    if(currentRouting === POLY_PRE && (oqe.oqe === "AVAILABLE_POLY_DEPTH1" || oqe.oqe === "AVAILABLE_POLY_DEPTH2" || oqe.oqe === "AVAILABLE_POLY_DEPTH3")){
        const number = oqe.oqe.slice(-1)
        validatePolyDepth(oqe.oqe , oqe.value, number, bayDesignReqs, setErrors, setWarnings, isSuper, errorsAndWarnings)
    }
    if(currentRouting === POLY_LAYER){
        if((oqe.oqe === "LAYER_THICKNESS1" || oqe.oqe === "LAYER_THICKNESS2" || oqe.oqe === "LAYER_THICKNESS3")){
            const lastLayerOqeValue = signatureNonStructuralForm.find((oqe) => oqe.oqe === "LAST_LAYER")?.value
            const number = oqe.oqe.slice(-1)
            const overallTotalFloat = (number === "1" ? thicknessSummaryData?.overallTotal?.T1Float : number === "2" ? thicknessSummaryData?.overallTotal.T2Float : thicknessSummaryData?.overallTotal.T3Float) || 0
            const designSpace = (number === "1" ? bayDesignReqs?.polyInstallReq?.designSpace1 : number === "2" ? bayDesignReqs?.polyInstallReq?.designSpace2 : bayDesignReqs?.polyInstallReq?.designSpace3) || "0"
            const minNeutron = (number === "1" ? bayDesignReqs?.polyInstallReq?.minNeutronShieldThickness1 : number === "2" ? bayDesignReqs?.polyInstallReq?.minNeutronShieldThickness2 : bayDesignReqs?.polyInstallReq?.minNeutronShieldThickness3) || "0"
            validateLayerMinMaxThickness(overallTotalFloat, oqe.oqe, oqe.value, number, designSpace, setErrors, setWarnings, isSuper, errorsAndWarnings, bayDesignReqs?.polyInstallReq?.designSpace1, lastLayerOqeValue, minNeutron, signatures)
        }
        if(oqe.oqe === "LAST_LAYER" && oqe.value === "YES"){
            const washerLayerOqeValue = signatureNonStructuralForm.find((oqe) => oqe.oqe === "WASHER_LAYER")?.value
            validateNumberOfWasherLayers(washerLayerOqeValue, bayDesignReqs, thicknessSummaryData, setErrors, setWarnings, isSuper, errorsAndWarnings)
        }
        if(oqe.oqe === "POLY_KIND"){
            verifyPreviousLayers(signatures, oqe, setErrors, setWarnings, errorsAndWarnings, isSuper)
        }
    }
    if(currentRouting === NQCI){
        validateNQCIYesNo(signatures, oqe, setErrors, setWarnings, errorsAndWarnings, isSuper)
    }

}

export function validateThicknessGreaterThanMin(bayDesignReqs: PolyInstallRequirements | null, thicknessSummaryData: PolySummaryThicknessData | null, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings){

}

export function validateNumberOfWasherLayers(washerLayerOqeValue: string, bayDesignReqs: PolyInstallRequirements | null, thicknessSummaryData: PolySummaryThicknessData | null, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings) {
    if (bayDesignReqs?.polyInstallReq?.washerLayers1) {
        const layers = thicknessSummaryData?.layers || []

        let numberOfWasherLayers = 0
        for (let i = 0; i < layers.length; i++) {
            if (layers[i].washer === "YES") {
                numberOfWasherLayers++
            }
        }
        if (washerLayerOqeValue === "YES") {
            numberOfWasherLayers++
        }

        const washerLayers1 = convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers1) === undefined ? 0 : convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers1)
        const washerLayers2 = convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers2) === undefined ? 0 : convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers2)
        const washerLayers3 = convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers3) === undefined ? 0 : convertStringToNumber(bayDesignReqs?.polyInstallReq?.washerLayers3)

        const maxWasherLayers = Math.max(washerLayers1, washerLayers2, washerLayers3)

        if (numberOfWasherLayers > maxWasherLayers) {
            if(isSuper){
                setWarnings((prev) => ({ ...prev, ["LAST_LAYER"]: `Too many washer layers have been added. The maximum number of washer layers is ${maxWasherLayers}.` }));
                errorsAndWarnings.warnings = true
            }
            else{
                setErrors((prev) => ({ ...prev, ["LAST_LAYER"]: `Too many washer layers have been added. The maximum number of washer layers is ${maxWasherLayers}.` }));
                errorsAndWarnings.errors = true
            }
        }
        else if (numberOfWasherLayers < maxWasherLayers) {
            if(isSuper){
                setWarnings((prev) => ({ ...prev, ["LAST_LAYER"]: `Not enough washer layers have been added. The minimum number of washer layers is ${maxWasherLayers}.` }));
                errorsAndWarnings.warnings = true
            }
            else{
                setErrors((prev) => ({ ...prev, ["LAST_LAYER"]: `Not enough washer layers have been added. The minimum number of washer layers is ${maxWasherLayers}.` }));
                errorsAndWarnings.errors = true
            }
        }

    }
    else {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, ["BAY DESIGN NOT LOADED"]: "The Bay Design Data has not loaded properly. Sign unavailable at this time." }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, ["LAST_LAYER"]: "The Bay Design Data has not loaded properly. Sign unavailable at this time." }));
            errorsAndWarnings.errors = true
        }
    }
}

export function validateLayerMinMaxThickness(overallTotalFloat: number, oqeName: string, value: string, layerNumber: string, designSpace: string,  setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings, designSpace1: string | undefined, lastLayerOqeValue: string, minNeutron: string, signatures: SignatureWithOQESAndFiller[]) {
    if (designSpace1) { //old code was checking only on bayDesignReqs?.polyInstallReq?.designSpace1, replicated it that way in new code
        const oqeValueAsNumber = convertStringToNumber(value)
        //CR34432 CGOLDM-2705 We are now allowing up to 3 inches over design space for the user entry on ply pre, so we are allowing that here as well
        const maxThickness = designSpace === "0" ? 0 : convertStringToNumber(designSpace) + 3
        const overallThickness = overallTotalFloat + oqeValueAsNumber

        if (overallThickness > maxThickness) {
            if(isSuper){
                setWarnings((prev) => ({ ...prev, [oqeName]: `The maximum thickness for T${layerNumber} has been exceeded. The maximum design space is ${maxThickness}` }));
                errorsAndWarnings.warnings = true
            }
            else{
                setErrors((prev) => ({ ...prev, [oqeName]: `The maximum thickness for T${layerNumber} has been exceeded. The maximum design space is ${maxThickness}` }));
                errorsAndWarnings.errors = true
            }

        }

        //If last layer is YES, then we also need to check to make sure our total thickness for a layer is greater than the minimum neutron
        if(lastLayerOqeValue==="YES"){
            const minNeutronNumber = convertStringToNumber(minNeutron)

            if(overallThickness < minNeutronNumber){
                if(isSuper){
                    setWarnings((prev) => ({ ...prev, [oqeName]: `The total thickness for T${layerNumber} has not met the minimum neutron thickness. The minimum is ${minNeutron}` }));
                    errorsAndWarnings.warnings = true
                }
                else{
                    setErrors((prev) => ({ ...prev, [oqeName]: `The total thickness for T${layerNumber} has not met the minimum neutron thickness. The minimum is ${minNeutron}` }));
                    errorsAndWarnings.errors = true
                }
            }
        }

        //Warning if the total thickness after the users input exceeded what was entered on the PLY PRE step
        const validPlyPreSign = signatures.find((sig) => sig.signature.routingType === "PLY PRE" && isGoodSign(sig.signature))
        if(validPlyPreSign){
            const previousOqe = validPlyPreSign.oqesCollection.find((oqe) => oqe.name === `AVAILABLE_POLY_DEPTH${layerNumber}`)
            const previousValue = previousOqe?.value?.trim() || ""
            const plyPreThickness = convertStringToNumber(previousValue)
            if(previousValue){
                if(overallThickness > plyPreThickness){
                    setWarnings((prev) => ({ ...prev, [`HIGHER_THAN_INPUT_WARN_${layerNumber}`]: `The total thickness for T${layerNumber} (${overallThickness}) is greater than what was entered for Depth ${layerNumber} on the PLY PRE step (${previousValue}).` }));
                    errorsAndWarnings.warnings = true
                }
            }

        }
    }
    else {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, ["BAY DESIGN NOT LOADED"]: "The Bay Design Data has not loaded properly. Sign unavailable at this time." }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, [oqeName]: "The Bay Design Data has not loaded properly. Sign unavailable at this time." }));
            errorsAndWarnings.errors = true
        }

    }
}

export function validateTotalThickness (thicknessSummary: PolySummaryThicknessData | null, polyBayReqData: PolyInstallRequirements | null, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, errorsAndWarnings: ErrorsAndWarnings, isSuper: boolean ){
    let errorMessages: string[] = []

    if (thicknessSummary?.overallTotal && polyBayReqData?.polyInstallReq?.minNeutronShieldThickness1) {
            const minThicknessT1 = convertStringToNumber(convertStringToNumber(polyBayReqData.polyInstallReq.minNeutronShieldThickness1).toFixed(4))
            const minThicknessT2 = convertStringToNumber(convertStringToNumber(polyBayReqData.polyInstallReq.minNeutronShieldThickness2).toFixed(4))
            const minThicknessT3 = convertStringToNumber(convertStringToNumber(polyBayReqData.polyInstallReq.minNeutronShieldThickness3).toFixed(4))

            const overallThicknessT1 = convertStringToNumber((thicknessSummary.overallTotal.T1Float).toFixed(4))
            const overallThicknessT2 = convertStringToNumber((thicknessSummary.overallTotal.T2Float).toFixed(4))
            const overallThicknessT3 = convertStringToNumber((thicknessSummary.overallTotal.T3Float).toFixed(4))

            if (overallThicknessT1 < minThicknessT1) {
                if(isSuper){
                    setWarnings((prev) => ({ ...prev, ["THICKNESS 1 WARNING"]: "The Minimum Neutron Shield Thickness has not been met for T1" }));
                    errorsAndWarnings.warnings = true
                }
                else{
                    errorMessages.push("The Minimum Neutron Shield Thickness has not been met for T1")
                }
            }
            if (overallThicknessT2 < minThicknessT2) {
                if(isSuper){
                    setWarnings((prev) => ({ ...prev, ["THICKNESS 2 WARNING"]: "The Minimum Neutron Shield Thickness has not been met for T2" }));
                    errorsAndWarnings.warnings = true
                }
                else{
                    errorMessages.push("The Minimum Neutron Shield Thickness has not been met for T2")
                }
            }
            if (overallThicknessT3 < minThicknessT3) {
                if(isSuper){
                    setWarnings((prev) => ({ ...prev, ["THICKNESS 3 WARNING"]: "The Minimum Neutron Shield Thickness has not been met for T3" }));
                    errorsAndWarnings.warnings = true
                }
                else{
                    errorMessages.push("The Minimum Neutron Shield Thickness has not been met for T3")
                }
            }
        }
        else {
            if(isSuper){
                setWarnings((prev) => ({ ...prev, ["BAY DESIGN NOT LOADED"]: "The Bay Design Data has not loaded properly. Sign unavailable at this time." }));
                errorsAndWarnings.warnings = true
            }
            else{
                errorMessages.push("The Bay Design Data has not loaded properly. Sign unavailable at this time.")
            }

        }

    return errorMessages
}

// CR34432 CGOLDM-2707
// A hard-stop error shall be presented to the user during PLY LAYER routing signoff if the "Poly Kind" is switched from Sheet (PE or PPC) and Bead (SPP) between layers.
function verifyPreviousLayers(signatures: SignatureWithOQESAndFiller[], oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, errorsAndWarnings: ErrorsAndWarnings, isSuper: boolean) {
    const validPlyLayerSigns = signatures.filter((sig) => sig.signature.routingType === "PLY LAYER" && isGoodSign(sig.signature))

    for(let sig of validPlyLayerSigns){

        const previousOqe = sig.oqesCollection.find((oqe) => oqe.name === "POLY_KIND")

        if(oqe.value === "SPP" && (previousOqe?.value === "PPC" || previousOqe?.value === "PE")){
            if(isSuper){
                setWarnings((prev) => ({ ...prev, [oqe.oqe]: `PE and/or PPC were used to install previous poly layers. You cannot select SPP as the Poly kind used.` }));
                errorsAndWarnings.warnings = true
            }
            else{
                setErrors((prev) => ({ ...prev, [oqe.oqe]: `PE and/or PPC were used to install previous poly layers. You cannot select SPP as the Poly kind used.` }));
                errorsAndWarnings.errors = true
            }
        }
        else if((oqe.value === "PPC" || oqe.value === "PE") && previousOqe?.value === "SPP"){
            if(isSuper){
                setWarnings((prev) => ({ ...prev, [oqe.oqe]: `SPP was used to install previous poly layers. You cannot select PE or PPC as the Poly kind used.` }));
                errorsAndWarnings.warnings = true
            }
            else{
                setErrors((prev) => ({ ...prev, [oqe.oqe]: `SPP was used to install previous poly layers. You cannot select PE or PPC as the Poly kind used.` }));
                errorsAndWarnings.errors = true
            }
        }

    }


}


function validateNQCIYesNo(signatures: SignatureWithOQESAndFiller[], oqe: RoutingTypeOqe, setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, errorsAndWarnings: ErrorsAndWarnings, isSuper: boolean) {

    const firstPlyLayerSign = signatures.find((sig) => sig.signature.routingType === "PLY LAYER" && isGoodSign(sig.signature) && sig.signature.subRoute === 1)

    const typeOqeValue = firstPlyLayerSign?.oqesCollection?.find((oqe) => oqe.name === "POLY_TYPE")?.value

    let checkLastLayer = false

    if (oqe.oqe === "BACKING_BAR_INSTALLED" && (typeOqeValue === "HDPE" || typeOqeValue === "V") && oqe.value !== "YES") {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, [oqe.oqe]: "Backing Bar Installed required when Layer Type is HDPE or V" }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, [oqe.oqe]: "Backing Bar Installed required when Layer Type is HDPE or V" }));
            errorsAndWarnings.errors = true
        }
    }
    else if (oqe.oqe === "BACKING_BAR_INSTALLED" && typeOqeValue === "BEAD" && oqe.value !== "YES") {
        checkLastLayer = true
    }
    if (oqe.oqe === "RIGID_BOARD_INSTALLED" && typeOqeValue === "BEAD" && oqe.value !== "YES") {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, [oqe.oqe]: "Rigid Board Installed required when Layer Type is Bead" }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, [oqe.oqe]: "Rigid Board Installed required when Layer Type is Bead" }));
            errorsAndWarnings.errors = true
        }
    }
    if (oqe.oqe === "PANEL_SURVEILLANCE_PERFORMED" && typeOqeValue === "BEAD" && oqe.value !== "YES") {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, [oqe.oqe]: "Panel Surveillance Performed required when Layer Type is Bead" }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, [oqe.oqe]: "Panel Surveillance Performed required when Layer Type is Bead" }));
            errorsAndWarnings.errors = true
        }
    }

    if (oqe.oqe === "LAST_LAYER_CHAMFERED" && checkLastLayer && oqe.value === "NO") {
        if(isSuper){
            setWarnings((prev) => ({ ...prev, [oqe.oqe]: "Verify Last Layer Chamfered" }));
            errorsAndWarnings.warnings = true
        }
        else{
            setErrors((prev) => ({ ...prev, [oqe.oqe]: "Verify Last Layer Chamfered" }));
            errorsAndWarnings.errors = true
        }
    }

}

function validatePolyDepth (oqeName: string, depth: string, layerNumber: string, bayDesignReqs: PolyInstallRequirements | null ,  setErrors: React.Dispatch<React.SetStateAction<ErrorType>>, setWarnings: React.Dispatch<React.SetStateAction<WarningType>>, isSuper: boolean, errorsAndWarnings: ErrorsAndWarnings) {

    //CR34432 CGOLDM-2705
    //Any user input on "Enter Depth 1/2/3" in PLY PRE routing signoff that is outside the +/- 3/8 inch tolerance allowance of the Design Space shall present a warning message to the user, but allow the signature to go through successfully. Tolerance check to be performed against T1, T2 and T3 (if applicable).
    //The only hard stop error condition that will prevent a signature is when the "Enter Depth 1/2/3" value is 3 inches or greater than the defined Design Space. A user entry that is below Min Shld Thk is allowed.
    const tolerance = .375

    if (bayDesignReqs?.polyInstallReq?.minNeutronShieldThickness1) {

            let designSpace = 0
            let minThickness = 0
            switch (convertStringToNumber(layerNumber)) {
                case 1:
                    designSpace = convertStringToNumber(bayDesignReqs.polyInstallReq.designSpace1) || 0
                    minThickness = convertStringToNumber(bayDesignReqs.polyInstallReq.minNeutronShieldThickness1) || 0
                    break
                case 2:
                    designSpace = convertStringToNumber(bayDesignReqs.polyInstallReq.designSpace2) || 0
                    minThickness = convertStringToNumber(bayDesignReqs.polyInstallReq.minNeutronShieldThickness2) || 0
                    break
                case 3:
                    designSpace = convertStringToNumber(bayDesignReqs.polyInstallReq.designSpace3) || 0
                    minThickness = convertStringToNumber(bayDesignReqs.polyInstallReq.minNeutronShieldThickness3) || 0
                    break
            }


            //The user can enter a value up to 3 inches greater than the design space. however we do not want this to apply if no design space data exists
            const additionalTolerance = designSpace ? 3 : 0
            //CR34432 CGOLDM-2705
            // if we have a designSpace number that is not zero, add the tolerance
            let designSpaceWithTolerance = designSpace == 0 ? designSpace : designSpace + tolerance
            let designSpaceMinusTolerance = designSpace == 0 ? designSpace : designSpace - tolerance

            if(depth){
                const depthnumber = convertStringToNumber(depth)

                //The entered depth for Depth X is less than the min required shielding of YY.
                if (depthnumber < minThickness) {
                    if(isSuper){
                        setWarnings((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is less than the min required shielding of ${minThickness}` }));
                        errorsAndWarnings.warnings = true
                    }
                    else{
                        setErrors((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is less than the min required shielding of ${minThickness}` }));
                        errorsAndWarnings.errors = true
                    }

                }
                //The entered depth for Depth X is greater than the max design space of YY.
                if (depthnumber > designSpaceWithTolerance) {
                    setWarnings((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is greater than the design space of ${designSpace} and outside a 3/8 inch tolerance` }));
                    errorsAndWarnings.warnings = true

                }
                //The entered depth for Depth X is greater than the max design space of YY but within the 3/8 in tolerance.
                if((depthnumber > designSpace) && (depthnumber <= designSpaceWithTolerance)){
                    setWarnings((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is greater than the design space of ${designSpace} but within a 3/8 inch tolerance.` }));
                    errorsAndWarnings.warnings = true
                }
                //The entered depth for Depth X is greater than the min design space of YY but not within the 3/8 in tolerance of the max.
                if((depthnumber >= minThickness) && (depthnumber < designSpaceMinusTolerance)){
                    setWarnings((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is outside of a 3/8 inch tolerance.` }));
                    errorsAndWarnings.warnings = true
                }
                //The entered depth for Depth X is 3 inches or greater than the max design space of YY.
                if(depthnumber >= designSpace + additionalTolerance){
                    if(isSuper){
                        setWarnings((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is ${additionalTolerance ? '3 inches or' : '' } greater than the design space of ${designSpace}.` }));
                        errorsAndWarnings.warnings = true
                    }
                    else{
                        setErrors((prev) => ({ ...prev, [oqeName]: `The entered depth for Depth ${layerNumber} is ${additionalTolerance ? '3 inches or' : '' } greater than the design space of ${designSpace}.` }));
                        errorsAndWarnings.errors = true
                    }
                }
            } //if we have a design space but no corresponding depth entry, that is an error condition
            else if(!depth && designSpace){
                if(isSuper){
                    setWarnings((prev) => ({ ...prev, [oqeName]: `Depth ${layerNumber} has corresponding design space data. Entry is required.` }));
                    errorsAndWarnings.warnings = true
                }
                else{
                    setErrors((prev) => ({ ...prev, [oqeName]: `Depth ${layerNumber} has corresponding design space data. Entry is required.` }));
                    errorsAndWarnings.errors = true
                }
            }

    }

}


export default function convertStringToNumber(input: string) {
    const regExp = /[a-zA-Z]/g;
    const inputString = String(input)

    if (!input) {
        return 0
    }
    if (inputString.trim() === "") {
        return 0
    }
    if (regExp.test(inputString)) {
        console.log("Number can not contain letters.")
        return 0
    }

    if (inputString) {
        const trimedString = inputString.trim()
        if (trimedString.includes("/")) {
            if (trimedString.includes(".")) {
                //create an error
                console.log("Fraction number input can not include decimal.")
                return 0
            }
            let number = 0
            let fraction
            if (trimedString.includes(" ")) {
                const splitString = trimedString.split(" ")
                number = parseInt(splitString[0], 10)
                fraction = splitString[1].split("/")
            }
            else if (trimedString.includes("-")) {
                const splitString = trimedString.split("-")
                number = parseInt(splitString[0], 10)
                fraction = splitString[1].split("/")
            }
            else {
                fraction = trimedString.split("/")
            }
            const top = parseInt(fraction[0], 10);
            const bottom = parseInt(fraction[1], 10)
            if (bottom !== undefined && top !== undefined && number !== undefined && !Number.isNaN(bottom) && !Number.isNaN(top) && !Number.isNaN(number) && bottom !== 0) {
                const result = number + top / bottom
                return result
            }
            else {
                console.log("Invalid number input.")
                return 0
            }

        }
        else {
            const pattern = new RegExp(/[~`!#$%\^&*+=\-\[\]\\';,/{}|\\":<>\?]/)

            let number = parseFloat(inputString)
            if (number !== undefined && !Number.isNaN(number) && !pattern.test(inputString)) {
                return number
            }
            else {
                console.log("Invalid number input.")
                return 0
            }
        }
    }
    else {
        return 0
    }

}


