import { Close } from "@mui/icons-material";
import { Box, Button, Dialog, DialogContent, Divider, Grid, Typography } from "@mui/material";
import React from "react";
import { BasicTable, LoadingButton, OtpDialog, StyledDialogAction, StyledDialogHeader, StyledIconButton } from "../../components";
import { useLoan, useNewRows } from "../../features";
import { formatVal } from "../../utils/string";
import { useConfirmDialog } from '../../providers';

const columns = [
    { id: 'member_id', label: 'Member Id', minWidth: 100 },
    { id: 'mm_name', label: 'Member Name', minWidth: 100 },
    { id: 'loan_amount', label: 'Credit Point', minWidth: 100 }
];

const createData = (data = []) => {
    return data.map(item => {
        return {
            ...item,
        }
    })
}


/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const CreateLoanContractDialog = (props) => {
    const { addNewRow } = useNewRows();
    const { newloanData, committee_id } = props;
    const { apiAction, sendOTP, createNewLoan, fetchLoanListByCommitteeId, refreshDialogState } = useLoan();
    const [otp, setOtp] = React.useState({isOpen: false, id: null, isError: false, isLoading: false, errorMessage: ""});
    const [dataForLoanCreation, setLoanCreateData] = React.useState({});
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();

    const submit = () => {
        setLoanCreateData({
            ...dataForLoanCreation,
            committee_id,
            payback_date: newloanData.payback_date,
        });

        showConfirmDialog({
            type: 'warning',
            title: 'Send OTP code?',
            description: `Do you want to send otp code to committee chairman phone number to confirm loan contract creation ?`,
            handleConfirm: () => onLoanContractCreateConfirm()
        });
    }
    
    const onLoanContractCreateConfirm = () => {
        sendOTP(committee_id).then(otp_id => {
            openOtpDialog(otp_id);
        }).catch(errorMsg => {
            console.log(errorMsg);
        })
    }

    const onOtpSubmit = async (otpCode) => {
        const loan = {
            payback_date: dataForLoanCreation.payback_date,
            otp_id: otp.id,
            confirm_otp: otpCode,
            committee_id: dataForLoanCreation.committee_id,
        };

        setOtp(prevState => ({...prevState, isLoading: true}));
            createNewLoan(loan).then((newLoan) => {
                let id = newLoan._id;
                addNewRow(id);
                fetchLoanListByCommitteeId(committee_id);
                closeOtpDialog();
                props.handleClose();
            }).catch( errMsg => {
                setOtp(prevState => ({...prevState, isLoading: false, isError: true, errorMessage: errMsg}));
            })
    }

    const openOtpDialog = (otp_id) => {
        setOtp(prevState => ({...prevState, id: otp_id, isOpen: true}));
    }

    const closeOtpDialog = () => {
        setOtp({isOpen: false, isError: false, isLoading: false, errorMessage: '', id: null});
    }

    React.useEffect(() => {
        if (props.isOpen) {
            refreshDialogState();
        }
    }, [props.isOpen]);

    return (
        <>
            <OtpDialog 
                isOpen={otp.isOpen} 
                handleClose={closeOtpDialog}
                submit={onOtpSubmit}
                isError={otp.isError}
                errorMessage={otp.errorMessage}
                isLoading={otp.isLoading}
            />
            <ConfirmDialog />
            <Dialog fullWidth open={props.isOpen} maxWidth='md' sx={{ height: 'auto', overflow: 'auto' }}>
                <StyledDialogHeader title="Create New Loan Contract">
                    <StyledIconButton label="Close" onClick={props.handleClose}>
                        <Close />
                    </StyledIconButton>
                </StyledDialogHeader>
                <DialogContent sx={{overflowY: 'auto'}}>
                    <Grid
                        container
                        direction={'row'}
                        noValidate
                        autoComplete="off"
                        sx={{overflowY: 'auto'}}
                    >
                        <Grid item xs={12} md={6} lg={6} sx={{ p: '20px'}}>
                            <ReadOnlyText label={'Total Credit Points'} value={newloanData.total_points} valueType={'number'}/>
                            <ReadOnlyText label={'Total Active Members'} value={newloanData.member_count} />
                            <ReadOnlyText label={'Equally Split Amount'} value={newloanData.points_each_member} valueType={'number'}/>
                            <ReadOnlyText label={'Cash Collection Date'} value={newloanData.payback_date} valueType={'date'}/>

                        </Grid>
                        <Grid item xs={12} md={6} lg={6} sx={{ p: '20px 0 20px 20px' }}>
                            <Grid sx={{ py: 2 }}>
                                <Caption noDivider label='Allocated Member List' />
                            </Grid>
                            <Grid sx={{ height: '400px', overflowY: 'scroll' }}>
                                <BasicTable
                                    isLoading={false}
                                    isError={false}
                                    errorMsg={''}
                                    onError={() => console.log('to handle the error')}
                                    columnsConfig={columns}
                                    rowData={createData(newloanData.members)}
                                    noPagination
                                    handleOnRowClick={() => { }}
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                </DialogContent>
                <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                    <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                    <LoadingButton
                        isLoading={apiAction.isLoading}
                        label="Create"
                        // onClick={sendOTPToCommitteeChairman}
                        onClick={() => submit()}
                        loadingIconSize={20}
                    />
                </StyledDialogAction>
            </Dialog>
        </>
    )
}

export default CreateLoanContractDialog;

const Caption = (props) => {
    return (
        <>
            {!props.noDivider && <Divider sx={{ mt: 2 }} />}
            <Typography sx={{ mb: 0 }} variant="caption">{props.label}</Typography>
        </>
    )
};

const ReadOnlyText = ({ label, value, valueType }) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '4px', mt: '20px' }}>
            <Typography variant="h5" sx={{ textTransform: 'capitalize', mr: '20px' }} mb={0} fontSize="14px">{label}</Typography>
            <Typography variant="h6" mb={1}>{formatVal(value, valueType)}</Typography>
        </Box>
    )
}