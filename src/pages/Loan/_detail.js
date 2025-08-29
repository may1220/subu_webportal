import { Button, Typography } from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { LoadingButton, OtpDialog, ReadOnlyTextBox, SessionBox, SessionBoxContent, SessionBoxHeader, ShadowBox, StyledIconButton } from "../../components";
import LocationIndicator from "../../components/Box/LocationIndicator";
import { useLoan, useUser } from "../../features";
import DetailContractList from "./_detailContractList";
import { useConfirmDialog } from "../../providers";
import LoanStatusChip from "../../components/Chips/LoanStatusChip";
import LoanContractCloseDialog from "./_closeDetailDialog";
import useAlert from "../../providers/_alertDialog";
import { formatVal } from "../../utils/string";
import LoanDetailPrintPreview from "./_loanDetailPrintPreview";
import PrintIcon from '@mui/icons-material/Print';
import LoanTransactionHistoryList from "./_loanTransactionHistoryList";
import HistoryIcon from '@mui/icons-material/History';

const ifLoanFullyPaid = (array = []) => {
    let paidStatus = 'partial';
    let paidCount = 0;
    array.forEach(item => {
        if(item.status === 'paid') {
            paidCount = paidCount + 1;
        }
        if(paidCount === array.length) {
            paidStatus = 'fully';
        }
    });
    return paidStatus;
}

/**
 * ## Loan Detail
 * @param {String} loanId 
 * @returns 
 */
const LoanDetail = () => {
    const { hasPermission } = useUser();
    const { loan_id } = useParams();
    const [transactionHistory, setTransactionHistory] = useState({ isOpen: false });
    const [loanContract, setLoanContract] = useState(null);

    const [refreshFlag, setRefreshFlag] = useState(false);
    const [isLoanContractCloseOpen, setIsLoanContractCloseOpen] = useState(false);
    const [otp, setOtp] = useState({ isOpen: false, id: null, isError: false, isLoading: false, errorMessage: "", onsub: null });
    const {
        getLoanDetail,
        sendOTP,
        transferPointToAllMember,
        isLoading,
        isError,
        errorMessage,
    } = useLoan();
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
    const { showAlert, AlertDialog } = useAlert();

    const getLoanInfoFormat = (loan) => {
        return [
            ['Village Name(MM)', loan?.committee.mm_committee_name],
            ['Lent Credit Point', loan?.lent_credit_point],
            ['Village Name(EN)', loan?.committee.en_committee_name],
            ['No of Members', loan?.total_members],
            ['Phone No', loan?.committee.username],
            ['Contract Date', loan && formatVal(loan?.created_at, 'date')],
            [
                'Village Location',
                <LocationIndicator
                    key={loan?._id}
                    regionName={loan?.committee?.region?.mm_name}
                    townshipName={loan?.committee?.township?.mm_name}
                    villageTractName={loan?.committee?.village_tract?.mm_name}
                    typoVariant="h5"
                    sx={{ margin: 0 }}
                />
            ]
        ]
    }

    useEffect(() => {
        const controller = new AbortController();
        getLoanDetail(loan_id, { signal: controller.signal }).then(loan => {
            setLoanContract(loan);
        });

        return () => controller.abort();
    }, [loan_id, refreshFlag]);

    const onCloseContract = () => {
        let isPastCashColellectionDate = loanContract ? 
            new Date().toISOString().split('T')[0] < loanContract.cash_collection_date.split('T')[0] ? true : false : false;
        
        if(loanContract.status === 'to collect' && isPastCashColellectionDate) {
            showAlert({
                type: 'error',
                title: 'Alert',
                description: `Loan contract cannot be closed before cash collection date`,
            });
            return;
        }

        let isPartialLostOr100PercentLost = loanContract.status === 'to collect' || ifLoanFullyPaid(loanContract?.contract_detail) === 'partial';

        if(isPartialLostOr100PercentLost && !hasPermission('closeLoanContractAsPatialPaid')) {
            showAlert({
                type: 'error',
                title: 'Alert',
                description: `Partial Lost Or 100 % Lost ဖြစ်နေသော ငွေချေးစာချုပ်အား ရုံးခွဲများမှပိတ်ခွင့်မရှိပါ။ ရုံးချုပ်သို့ဆက်သွယ်ဆောင်ရွက်ပါ`,
            });
            return;
        }

        setIsLoanContractCloseOpen(true);
    }

    const onTransferContract = () => {
        showConfirmDialog({
            type: 'warning',
            title: 'Transfer all members in loan contract?',
            description: `Are you sure you want to transfer point to all members in loan contract for ${loanContract.committee.mm_committee_name} 
                            committee. OTP code will be sent to committee chairman phone number.
                        `,
            handleConfirm: () => {
                sendOTP(loanContract?.committee?._id).then(otp_id => {
                    setOtp(prevState => ({ ...prevState, id: otp_id, isOpen: true, onsub: onTransferOtpSubmit }));
                });
            }
        })
    }

    const onTransferOtpSubmit = async (otpCode, otp_id) => {
        setOtp(prevState => ({ ...prevState, isLoading: true }));
        let data = {
            loan_id: loanContract._id,
            committee_id: loanContract?.committee?._id,
            confirm_otp: otpCode,
            otp_id
        };

        transferPointToAllMember(data).then(() => {
            setRefreshFlag(!refreshFlag);
            closeOtpDialog();
        }).catch(errMsg => {
            setOtp(prevState => ({ ...prevState, isLoading: false, isError: true, errorMessage: errMsg }));
        });
    }

    const closeOtpDialog = () => {
        setOtp({ isOpen: false, isError: false, isLoading: false, errorMessage: '', id: null, onsub: null });
    }

    const data = loanContract;


    const [printDialog, setPrintDialog] = useState({ isOpen: false, data: null });
    const openPrintDialog = (data) => {
        setPrintDialog(() => ({ isOpen: true, data: data }));
    }
    const closePrintDialog = () => {
        setPrintDialog(() => ({ isOpen: false }));
    }

    return (
        <>
            <LoanDetailPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
            <SessionBox
                isLoading={isLoading}
                isError={isError}
                errorMessage={errorMessage}
                onRetry={() => setRefreshFlag(!refreshFlag)}
            >
                {loanContract &&
                    <>
                        <AlertDialog />
                        <ConfirmDialog />
                        <LoanTransactionHistoryList isOpen={transactionHistory.isOpen} loan_id={loan_id} handleClose={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: false }))} />
                        <LoanContractCloseDialog
                            isOpen={isLoanContractCloseOpen}
                            handleClose={() => setIsLoanContractCloseOpen(false)}
                            loanId={loanContract._id}
                            onSuccess={() => {
                                setRefreshFlag(!refreshFlag);
                                setIsLoanContractCloseOpen(false);
                            }
                            }
                        />
                        <OtpDialog
                            isOpen={otp.isOpen}
                            handleClose={closeOtpDialog}
                            submit={(val) => otp.onsub(val, otp.id)}
                            isError={otp.isError}
                            errorMessage={otp.errorMessage}
                            isLoading={otp.isLoading}
                        />
                        <SessionBoxHeader>
                            <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <Typography variant="h2">Contract Detail</Typography>
                                <LoanStatusChip status={loanContract.status} />
                            </Box>
                            <Box sx={{ display: 'flex', gap: '10px' }}>
                                {
                                    <StyledIconButton label="Transaction History" loan_id={loan_id} onClick={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: true }))}>
                                        <HistoryIcon />
                                    </StyledIconButton>
                                }
                                {
                                    loanContract.is_closed == false &&
                                    <LoadingButton
                                        isLoading={false}
                                        label="Close Contract"
                                        onClick={onCloseContract}
                                        action="closeLoanContract"
                                    />
                                }
                                {
                                    loanContract.status == 'to transfer' &&
                                    <LoadingButton
                                        isLoading={false}
                                        label="Transfer Point"
                                        onClick={onTransferContract}
                                        action="transferPoint"
                                    />
                                }
                                <Button variant="contained" color="primary" onClick={() => openPrintDialog(data)} sx={{ display: "flex", gap: 2, }}>
                                    <PrintIcon sx={{ color: '#fff', fontSize: "14px" }} />
                                    <Typography variant="h6" mb={1} fontSize="10px" color="#fff">PRINT</Typography>
                                </Button>
                            </Box>

                        </SessionBoxHeader>
                        <SessionBoxContent>
                            <ShadowBox title="Information">
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: '20px', mt: 3 }}>
                                    {
                                        getLoanInfoFormat(loanContract).map(loan => (
                                            <ReadOnlyTextBox key={loan[0]} label={loan[0]} value={loan[1]} />
                                        ))
                                    }
                                </Box>
                            </ShadowBox>
                            <ShadowBox title="Contract List">
                                <DetailContractList mainContractId={loan_id} />
                            </ShadowBox>
                        </SessionBoxContent>

                    </>
                }
            </SessionBox>
        </>
    )
}

export default LoanDetail;
