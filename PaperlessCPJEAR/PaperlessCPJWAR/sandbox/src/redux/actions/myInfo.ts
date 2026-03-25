import { createActionTypes, Options, shouldReload, genericRequest, selectCachedDataOnceResolved } from "../common";
import { DispatchType, RootState } from "../store";
import { selectInitProperties, selectMyInfo } from "../selectors";
import { GET_USER_INFO } from "../../constants/Urls";
import { initializeProperties } from "./internal/miscellaneous";

export const MY_INFO_ACTION_TYPES = createActionTypes('my info');
export const requestMyInfo = (userOptions: Options) => {
    return async (dispatch: DispatchType, getState: () => RootState) => {
        const options = userOptions;
        const cache = selectMyInfo(getState());
        const ip = selectInitProperties(getState());

        const shouldExecute = shouldReload(cache, options);
        if (shouldExecute) {
            return dispatch(genericRequest(MY_INFO_ACTION_TYPES, options, { method: 'get', url: GET_USER_INFO(ip?.initializePropertiesRequest?.data?.ebdtwEjbUrl) }));
        } else {
            return await selectCachedDataOnceResolved(cache);
        }
    }
}
