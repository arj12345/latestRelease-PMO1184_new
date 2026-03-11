import { DEFAULT_FAILURE_PROPS, DEFAULT_REQUEST_PROPS, DEFAULT_SUCCESS_PROPS } from "..";
import { InitializeState } from "../../../model/internal/InitProperties";
import { INITIATE_CPJ_PROPERTIES_ACTION_TYPES } from "../../actions";
import { NET_STATUS } from "../../common";

interface IDefaultState {
    initializePropertiesRequest: InitializeState | null,
}

const defaultState: IDefaultState = {
    initializePropertiesRequest: null
};

export default function initPropertiesReducer(state: IDefaultState = defaultState, action: any) {
    const catalogNumberKey = action?.catalogNumber;

    switch (action.type) {
        case INITIATE_CPJ_PROPERTIES_ACTION_TYPES[NET_STATUS.REQUEST_TYPE]:
            return { ...state, initializePropertiesRequest: { ...DEFAULT_REQUEST_PROPS(action) } };
        case INITIATE_CPJ_PROPERTIES_ACTION_TYPES[NET_STATUS.SUCCESS_TYPE]:
            return { ...state, initializePropertiesRequest: { ...DEFAULT_SUCCESS_PROPS(action) } };
        case INITIATE_CPJ_PROPERTIES_ACTION_TYPES[NET_STATUS.FAILURE_TYPE]:
            return { ...state, initializePropertiesRequest: { ...DEFAULT_FAILURE_PROPS(action) } };

        default:
            return state;
    }
}
