import { ReduxCache } from "../../redux/common";

export interface InitializeState extends Omit<ReduxCache, 'data'> {
    data: string | null
}

