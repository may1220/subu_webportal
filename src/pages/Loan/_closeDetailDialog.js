import { Button, Dialog, Typography } from "@mui/material";
import { Box } from "@mui/system";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { BasicTable, LoadingButton, LoanStatusChip, OtpDialog, StyledDialogAction, StyledDialogContent, StyledDialogHeader } from "../../components";
import { useLoan } from "../../features";

const unpaidMemberColumns = [
    { id: 'name', label: 'Name', minWidth: 100 },
    { id: 'phone_no', label: 'Phone No', minWidth: 100 },
    { id: 'borrowed_credit_point', label: 'Borrowed Amount', minWidth: 100 },
    { id: 'used_credit_point', label: 'Used Amount', minWidth: 100 },
    { id: 'cash_to_collect', label: 'Cash To Collect', minWidth: 100 },
    { id: 'remaining_balance', label: 'Remain In Wallet', minWidth: 100 },
];

const createUnpaidMemberData = (members) => {
    return members.map(member => ({
        name: member.mm_name,
        phone_no: member.phone_no,
        borrowed_credit_point: member.borrowed_credit_point,
        used_credit_point: member.ar_amount,
        cash_to_collect: member.ar_amount,
        remaining_balance: member.credit_point
    }));
};

/**
 * # LoanContractCloseDialog
 * @param {Boolean} isOpen 
 * @param {Function} handleClose
 * @param {String} loanId
 * @param {Function} onSuccess Callback function on loan contract close success 
 * @returns 
 */
const LoanContractCloseDialog = (props) => {
    const { getLoanCloseInfo, sendLoanContractCloseOTP, closeLoanContract, apiAction } = useLoan();
    const [loanCloseDetail, setLoanCloseDetail] = useState(null);
    const [otp, setOtp] = useState({ isOpen: false, id: null, isError: false, isLoading: false, errorMessage: "" });
    const [isLoading, setIsLoading] = useState(false);

    const onLoanContractCloseConfirm = () => {
        sendLoanContractCloseOTP(loanCloseDetail._id).then(otp_id => {
            openOtpDialog(otp_id);
        });
    }

    const onOtpSubmit = async (otpCode) => {
        setOtp(prevState => ({ ...prevState, isLoading: true }));
        closeLoanContract(loanCloseDetail._id, otp.id, otpCode).then(() => {
            typeof props.onSuccess === 'function' && props.onSuccess();
            closeOtpDialog();
        }).catch(errMsg => {
            setOtp(prevState => ({ ...prevState, isLoading: false, isError: true, errorMessage: errMsg }));
        });
    }

    const openOtpDialog = (otp_id) => {
        setOtp(prevState => ({ ...prevState, id: otp_id, isOpen: true }));
    }

    const closeOtpDialog = () => {
        setOtp({ isOpen: false, isError: false, isLoading: false, errorMessage: '', id: null });
    }

    useEffect(() => {
        if (!props.loanId || !props.isOpen) {
            return;
        }

        setIsLoading(true);
        const controller = new AbortController();
        getLoanCloseInfo(props.loanId, { signal: controller.signal })
            .then(data => {
                setLoanCloseDetail(data);
            })
            .catch(() => props.handleClose())
            .finally(() => setIsLoading(false));

        return () => {
            controller.abort();
            setLoanCloseDetail(null);
        }
    }, [props.loanId, props.isOpen]);

    return (
        <Dialog open={props.isOpen} fullWidth maxWidth="md">
            <OtpDialog
                isOpen={otp.isOpen}
                handleClose={closeOtpDialog}
                submit={onOtpSubmit}
                isError={otp.isError}
                errorMessage={otp.errorMessage}
                isLoading={otp.isLoading}
            />
            <StyledDialogHeader title="Loan Contract Close" chips={loanCloseDetail ? <LoanStatusChip status={loanCloseDetail.status} /> : null} isLoading={isLoading} />

            {
                loanCloseDetail &&
                <>
                    <StyledDialogContent isLoading={isLoading}>
                        <GridText label="Lent Amount" value={loanCloseDetail.lent_credit_point} />
                        <GridText label="Close Contract Amount" value={loanCloseDetail.close_amount} />
                        <GridText label="Total Members" value={loanCloseDetail.total_members} />
                        <GridText label="Close Contract Date" value={dayjs(loanCloseDetail.close_date).format('YYYY-MM-DD hh:mm A')} />
                        {
                            loanCloseDetail.unpaid_members.length > 0 &&
                            <>
                                <div style={{ borderBottom: '1px dashed gray' }}></div>
                                <Box sx={{ mt: 3, overflow: 'auto' }}>
                                    <Typography variant="h5">Unpaid Members</Typography>
                                    <BasicTable
                                        columnsConfig={unpaidMemberColumns}
                                        rowData={createUnpaidMemberData(loanCloseDetail.unpaid_members)}
                                        noPagination={true}
                                    />
                                    <Box sx={{ mt: 3, padding: '20px', bgcolor: "#f8d7da", color: (theme) => theme.palette.error.main }}>
                                        <Typography variant="p">
                                            အထက်ပါ မပေးဆောင်သော အဖွဲ့ဝင် {loanCloseDetail.unpaid_members.length} ယောက်အား Deactivate ပြုလုပ်၍ Wallet ထဲတွင် လက်ကျန် ရှိနေသော Point များကို နှုတ်ယူသွားပါမည်။
                                        </Typography>
                                    </Box>
                                </Box>
                            </>
                        }
                    </StyledDialogContent>
                </>
            }

            <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                <Button variant="outlined" onClick={props.handleClose}>Close</Button>
                <LoadingButton
                    isLoading={apiAction.isLoading}
                    label="Confirm"
                    disabled={isLoading}
                    loadingIconSize={20}
                    onClick={onLoanContractCloseConfirm}
                />
            </StyledDialogAction>
        </Dialog>
    )
}

const GridText = ({ label, value }) => {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <Typography variant="h3">{label}</Typography>
            <Typography variant="h5">{value}</Typography>
        </Box>
    )
}

export default LoanContractCloseDialog;