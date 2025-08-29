import React, {useState} from "react";
import {
    Box,
    Button,
    Typography
} from '@mui/material';
import { SessionBox, SessionBoxContent, StyledIconButton } from '../../components';
import { useParams } from 'react-router-dom';
import { useFundAllocation } from '../../features';
import PrintIcon from '@mui/icons-material/Print';
import FundAllocationPrintPreview from "./_fundAllocationPrintPreview";
import FundAllocationTransactionHistory from "./_allocationTransactionHistory";
import HistoryIcon from '@mui/icons-material/History';
import { formatVal } from "../../utils/string";

const FundAllocationDetail = () => {

    const { fund_allocation_id } = useParams();
    const { getFundAllocationDetail } = useFundAllocation();
    const data = getFundAllocationDetail(fund_allocation_id);
    const [transactionHistory, setTransactionHistory] = useState({ isOpen: false });
    // let compToPrintRef = React.useRef();
    const [printDialog, setPrintDialog] = useState({ isOpen: false, data: null });
      const openPrintDialog = (data) => {
            setPrintDialog(() => ({ isOpen: true, data: data }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
      }

    return (
        <>
        <FundAllocationPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
        <SessionBox>
            <FundAllocationTransactionHistory isOpen={transactionHistory.isOpen} allocation_id={fund_allocation_id} handleClose={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: false }))}/>
            <SessionBoxContent>
                <Box sx={{ width: '100%', mb: 10 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        {/* <Button variant="contained" color="primary" sx={{ display: "flex", }}>
                            <ReactToPrint
                                trigger={() => <StyledIconButton sx={{ gap: 2, }}>
                                    <PrintIcon sx={{ color: '#fff', fontSize: "14px" }} />
                                    <Typography variant="h6" mb={2} fontSize="10px" color="#fff">PRINT</Typography>
                                </StyledIconButton>}
                                content={() => compToPrintRef}
                            />
                        </Button> */}
                        <StyledIconButton label="Transaction History" onClick={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: true }))}>
                            <HistoryIcon/>
                        </StyledIconButton>
                         <Button variant="contained" color="primary" onClick={() => openPrintDialog(data)} sx={{ display: "flex", gap: 2,  }}>
                                <PrintIcon sx={{ color: '#fff', fontSize:"14px" }} />
                                <Typography variant="h6" mb={1} fontSize="12px" color="#fff">PRINT</Typography>
                        </Button>
                    </Box>
                    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', mt: 2, columnGap: 2, }}>
                        <Box>
                            <Typography variant="h6" mb={0} fontSize="14px" fontWeight="bold" color="#000">Allocated Date</Typography>
                            <Typography variant="h6" mb={0} fontSize="14px">{data?.allocated_date}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="h6" mb={0} fontSize="14px" fontWeight="bold" color="#000">Branch Name</Typography>
                            <Typography variant="h6" mb={0} fontSize="14px">{data?.branch}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="h6" mb={0} fontSize="14px" fontWeight="bold" color="#000">Total Amount</Typography>
                            <Typography variant="h6" mb={0} fontSize="14px">{formatVal(data?.fund_allocated_total_amount, 'number')}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="h6" mb={0} fontSize="14px" fontWeight="bold" color="#000">Created By</Typography>
                            <Typography variant="h6" mb={0} fontSize="14px">{data?.created_by}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="h6" mb={0} fontSize="14px" fontWeight="bold" color="#000">Description</Typography>
                            <Typography variant="h6" mb={0} fontSize="14px">{data?.description}</Typography>
                        </Box>
                    </Box>
                </Box>

            </SessionBoxContent>
        </SessionBox>
        </>
    )
};
export default FundAllocationDetail;
