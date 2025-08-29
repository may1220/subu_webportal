import React, {useState} from "react";
import { Box, Button, Typography } from '@mui/material';
import { SessionBox, SessionBoxHeader, StyledIconButton  } from '../../components';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useParams } from 'react-router-dom';
import PrintIcon from '@mui/icons-material/Print';
import { useFundReceivingInvoice, useThemeSetting } from '../../features';
import FundReceivingPrintPreview from "./_fundReceivingPrintPreview";
import FundReceivingInvoiceTransactionHistory from "./_fundReceivingInvoiceTransactionHistory";
import HistoryIcon from '@mui/icons-material/History';
import { formatVal } from "../../utils/string";


const FundReceivingInvoiceDetail = () => {
      const { mode } = useThemeSetting();
      const { fund_receiving_invoice_id } = useParams();
      const { getFundReceivingInvoiceDetail } = useFundReceivingInvoice();
      const data = getFundReceivingInvoiceDetail(fund_receiving_invoice_id);
      const [transactionHistory, setTransactionHistory] = useState({ isOpen: false });

      const [printDialog, setPrintDialog] = useState({ isOpen: false, data: null });
      const openPrintDialog = (data) => {
            setPrintDialog(() => ({ isOpen: true, data: data }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
      }

      return (
            <>
            <FundReceivingPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
            <SessionBox>
                  <FundReceivingInvoiceTransactionHistory isOpen={transactionHistory.isOpen} invoice_id={fund_receiving_invoice_id} handleClose={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: false }))}/>
                  <SessionBoxHeader>
                        <Box sx={{ width: '100%', mb: 10 }}>
                              <Box sx={{ padding: '10px 20px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', borderBottom: '1px solid rgba(100, 100, 100, 0.1)', position: 'sticky', top: 0, left: 0, zIndex: 2 }}>
                                    <StyledIconButton label="Transaction History" onClick={() => setTransactionHistory(prevState => ({ ...prevState, isOpen: true }))}>
                                          <HistoryIcon/>
                                    </StyledIconButton>
                                     <Button variant="contained" color="primary" onClick={() => openPrintDialog(data)}
                                                sx={{ display: "flex", gap: 2,  }}
                                          >
                                                <PrintIcon sx={{ color: '#fff', fontSize:"14px" }} />
                                                <Typography variant="h6" mb={1} fontSize="10px" color="#fff">PRINT</Typography>
                                    </Button>
                              </Box>
                              <Box sx={{ p: "20px" }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 15, }}>
                                          <Box sx={{ mt: 2, mb: 0, columnGap: 2, }}>
                                                <Typography variant="h6" mb={0} fontSize="10px">Donor</Typography>
                                                <Typography variant="h4" mb={0} fontSize="16px" color="black">{data?.donor_name}</Typography>
                                          </Box>
                                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 0, columnGap: 2, }}>
                                                <Box>
                                                      <Typography variant="h6" mb={0} fontSize="11px" fontWeight="bold" color="#000">Invoice Date</Typography>
                                                      <Typography variant="h6" mb={0} fontSize="11px" fontWeight="bold" color="#000">Invoice Number</Typography>
                                                      <Typography variant="h6" mb={0} fontSize="11px" fontWeight="bold" color="#000">Reference Number</Typography>
                                                </Box>
                                                <Box>
                                                      <Typography variant="h6" mb={0} fontSize="11px">{data?.funding_receiving_invoice_date}</Typography>
                                                      <Typography variant="h6" mb={0} fontSize="11px">{data?.invoice_no}</Typography>
                                                      <Typography variant="h6" mb={0} fontSize="11px">{data?.reference_number}</Typography>
                                                </Box>
                                          </Box>
                                    </Box>

                                    <TableContainer>
                                          <Table sx={{ minWidth: 700, mb: 5 }}>
                                                <TableHead style={{ backgroundColor: mode === 'light' ? "#EAEAEA" : "#282C34", borderRadius: '10px', }}>
                                                      <TableRow >
                                                            <TableCell style={{ borderBottom: 'none', fontWeight: 'bold' }} >Description</TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none', fontWeight: 'bold' }}>Qty</TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none', fontWeight: 'bold' }}>Price</TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none', fontWeight: 'bold' }}>Amount</TableCell>
                                                      </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                      <TableRow>
                                                            <TableCell>{data?.description}</TableCell>
                                                            <TableCell align="right">1</TableCell>
                                                            <TableCell align="right">{formatVal(data?.funding_receiving_invoice_amount, 'number')}</TableCell>
                                                            <TableCell align="right">{formatVal(data?.funding_receiving_invoice_amount, 'number')}</TableCell>
                                                      </TableRow>
                                                      <TableRow>
                                                            <TableCell style={{ borderBottom: 'none' }}></TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none' }}></TableCell>
                                                            <TableCell align="right">Subtotal</TableCell>
                                                            <TableCell align="right">{formatVal(data?.funding_receiving_invoice_amount, 'number')}</TableCell>
                                                      </TableRow>
                                                      <TableRow>
                                                            <TableCell style={{ borderBottom: 'none' }}></TableCell>
                                                            <TableCell style={{ borderBottom: 'none' }}></TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none' }}>Total Amount</TableCell>
                                                            <TableCell align="right" style={{ borderBottom: 'none' }}>{formatVal(data?.funding_receiving_invoice_amount, 'number')}</TableCell>
                                                      </TableRow>
                                                </TableBody>
                                          </Table>
                                    </TableContainer>
                              </Box>
                        </Box>
                  </SessionBoxHeader>
            </SessionBox>
            </>
      )
};
export default FundReceivingInvoiceDetail;
