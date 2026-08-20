import { View, Text } from 'react-native'
import {useAuth} from "@clerk/expo";
import React from 'react'
import { Redirect } from 'expo-router'

export default function Index() {
    const {isSignedIn, isLoaded} = useAuth();
    

    if(!isLoaded){
        return null;
    }

    if(isSignedIn){
        return  <Redirect href="/(root)/(tabs)" />
        
    }
    return <Redirect href="/sign-up"/>


   
}