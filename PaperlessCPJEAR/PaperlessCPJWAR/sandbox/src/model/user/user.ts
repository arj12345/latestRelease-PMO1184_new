import { ReduxCache } from "../index";

export interface User {
    badge: string,
    userid: string,
    givenname: string,
    initials: string,
    surname: string,
    telephonenumber:string,
    mobile: string,
    title: string,
    depttitle: string,
    departmentnumber: string
}

export interface UserProfile {
    userid: string,
    givenname: string,
    surname: string,
    fullName: string,
    middleInitial: string,
    company: string,
    departmentnumber: string,
    depttitle: string,
    email: string,
    badge: string,
    qualifiedBadgeNumber: string,
    title: string,
    telephonenumber: string
}

export interface UserState extends Omit<ReduxCache, 'data'> {
    data: User | null
 }

export interface UserProfileState extends Omit<ReduxCache, 'data'> {
    data: UserProfile | null
}
 
