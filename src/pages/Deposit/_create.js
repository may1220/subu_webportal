import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, FormHelperText, TextField } from "@mui/material";
import { Box } from "@mui/system";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TYDatePicker} from "../../components";
import CommitteeSelector from "../../components/Inputs/CommitteeSelector";
import { useDeposit } from "../../features";
import DepositPrintPreview from "./_printPreview";

/**
 * ## Create deposit
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @returns 
 */
const CreateDepositDialog = (props) => {
    const [cashCollectionDate, setCashCollectionDate] = useState(null);
    const [nextDepositDate, setNextDepositDate] = useState(null);
    const [printDialog, setPrintDialog] = useState({isOpen: false, deposit: null});

    const {createNewDeposit, apiAction} = useDeposit();
    const {
        register,
        handleSubmit,
        setValue,
        setError,
        reset,
        formState: { errors }
    } = useForm();

    const openPrintDialog = (deposit) => {
        setPrintDialog(() => ({isOpen: true, deposit}));
    }

    const closePrintDialog = () => {
        setPrintDialog(() => ({isOpen: false, deposit: null}));
    }

    const onCashCollectionDateChange = (date) => {
        const isoDate = date ? dayjs(date).toISOString() : null;
        setValue('cash_collection_date', isoDate, {shouldValidate: true});
        setCashCollectionDate(isoDate);
    }

    const onNextDepositDateChange = (date) => {
        const isoDate = date ? dayjs(date).toISOString() : null;
        setValue('next_deposit_date', isoDate, {shouldValidate: true});
        setNextDepositDate(isoDate);
    }

    const handleCommitteeSelect = (committee) => {
        setValue('committee_id', committee._id ?? null);
        setValue('office_id', committee.office?._id ?? null);   
    }

    const onSubmit = (data) => {
        createNewDeposit(data).then((data) => {
            openPrintDialog(data);
            props.handleClose();
        }).catch(err => {
            if(err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                      setError(fieldName, {type: 'custom', message});
                })
            }
        })
    }

    useEffect(() => {
        if(props.isOpen) {
            setCashCollectionDate(null);
            setNextDepositDate(null);
            reset();
        }
    }, [props.isOpen]);

    return (
        <>
            <DepositPrintPreview isOpen={printDialog.isOpen} deposit={printDialog.deposit} handleClose={closePrintDialog}/>
            <Dialog open={props.isOpen} maxWidth="100%">
                <StyledDialogHeader title="Create New Deposit Contract">
                    <StyledIconButton label="Close" onClick={props.handleClose}>
                            <Close />
                    </StyledIconButton>
                </StyledDialogHeader>
                <DialogContent>
                    <Box 
                        sx={{width: {sm: 250, md: 500, lg: 600}}}
                        component="form"
                        noValidate
                        autoComplete="off"
                    >
                        <CommitteeSelector onCommitteeSelect={handleCommitteeSelect}/>
                        <FormHelperText sx={{color: '#FF0000'}}>
                            {errors.committee_id?.message ?? ''}
                        </FormHelperText>
                        {/*
                        * Hidden props
                        */}
                        <TextField
                            sx={{display: 'none'}}
                            {
                                ...register('committee_id', {
                                    required: 'Committee is required'
                                })
                            }
                        />
                        <TextField
                            sx={{display: 'none'}}
                            {
                                ...register('office_id')
                            }
                        />

                        <TextField
                            label="Cash amount"
                            variant="outlined" 
                            size="small" 
                            sx={{minWidth: "100%"}} 
                            error={Boolean(errors.cash_amount)}
                            helperText={errors.cash_amount?.message ?? ''}
                            {
                                ...register('cash_amount', {
                                    required: 'Cash amount is required',
                                    pattern: {
                                        value: /\d/,
                                        message: 'Invalid value! Must be number.'
                                    }
                                })
                            }
                        />
                        <TextField
                            label="Credit point"
                            variant="outlined" 
                            size="small" 
                            sx={{minWidth: "100%"}} 
                            error={Boolean(errors.credit_point)}
                            helperText={errors.credit_point?.message ?? ''}
                            {
                                ...register('credit_point', {
                                    required: 'Credit point amount is required',
                                    pattern: {
                                        value: /\d/,
                                        message: 'Invalid value! Must be number.'
                                    }
                                })
                            }
                        />
                        <TYDatePicker
                            fullWidth={true}
                            label={"Cash Collection Date"}
                            value={cashCollectionDate}
                            setDate={onCashCollectionDateChange}
                        />
                        <FormHelperText sx={{color: '#FF0000'}}>
                            {errors.cash_collection_date?.message ?? ''}
                        </FormHelperText>
                        <TextField
                            sx={{display: 'none'}}
                            {
                                ...register('cash_collection_date', {
                                    required: 'Cash collection date is required'
                                })
                            }
                        />  

                        <TYDatePicker
                            fullWidth={true}
                            label={"Next Deposit Date"}
                            value={nextDepositDate}
                            setDate={onNextDepositDateChange}
                        />
                        <FormHelperText sx={{color: '#FF0000'}}>
                            {errors.next_deposit_date?.message ?? ''}
                        </FormHelperText>
                        <TextField
                            sx={{display: 'none'}}
                            {
                                ...register('next_deposit_date', {
                                    required: 'Next deposit date is required'
                                })
                            }
                        /> 
                        <TextField
                            label="Exchange rate"
                            variant="outlined" 
                            size="small" 
                            sx={{minWidth: "100%"}} 
                            error={Boolean(errors.exchange_rate)}
                            helperText={errors.exchange_rate?.message ?? ''}
                            {
                                ...register('exchange_rate', {
                                    required: 'Exchange rate is required',
                                    pattern: {
                                        value: /\d/,
                                        message: 'Invalid value! Must be number.'
                                    }
                                })
                            }
                        /> 
                    </Box>
                </DialogContent>
                <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                    <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                    <LoadingButton
                        isLoading={apiAction.isLoading}
                        label="Next"
                        onClick={handleSubmit(onSubmit)}
                        loadingIconSize={20}
                    />
                </StyledDialogAction>
            </Dialog>
        </>
    )
}

export default CreateDepositDialog;