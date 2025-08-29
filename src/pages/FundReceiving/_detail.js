import React, { useEffect, useState } from "react";
import { Box, Button, Typography } from '@mui/material';
import { ReadOnlyTextBox, SessionBox, SessionBoxContent, SessionBoxHeader, StyledTab, StyledTabs } from '../../components';
import { useFundReceiving, useFundAllocation, useUser } from '../../features';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import ReceivingInvoicesTabContent from "./_receivingInvoicesList";
import AllocationTabContent from "./_allocationList";
import PrintIcon from '@mui/icons-material/Print';
import FundingContractPrintPreview from "./_FundingContractPrintPreview";
import { formatVal } from "../../utils/string";
/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const FundReceivingDetail = () => {
      const { hasPermission } = useUser();
      const { receiving_id } = useParams();
      const { getFundReceivingDetail } = useFundReceiving();
      const { getFundAllocationListByContractId, fundAllocation } = useFundAllocation();
      const [data, setData] = useState(null);
      const [refreshFlag, setRefreshFlag] = useState(false);
      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;
      const path = location.pathname;
      
      useEffect(() => {
            const controller = new AbortController();
            getFundReceivingDetail(receiving_id, { signal: controller.signal }).then(rec => {
                  setData(rec);
            });

            return () => controller.abort();
      }, [receiving_id, refreshFlag]);

      const branchTotals = [];
      fundAllocation.forEach(item => {
            const branchName = item.branch;
            const totalAmount = item.fund_allocated_total_amount;
            if (Object.prototype.hasOwnProperty.call(branchTotals, branchName)) {
                  branchTotals[branchName] += totalAmount;
            } else {
                  branchTotals[branchName] = totalAmount;
            }
      });

      const [tab, setTab] = useState(0);
      const [printDialog, setPrintDialog] = useState({ isOpen: false, data: null });

      const openPrintDialog = (data) => {
            setPrintDialog(() => ({ isOpen: true, data: data }));
      }
      const closePrintDialog = () => {
            setPrintDialog(() => ({ isOpen: false }));
            // handleOnClose();
      }

      useEffect(() => {
            getFundAllocationListByContractId(receiving_id);
      }, []);

      useEffect(() => {
            if (hash === '#receivingInvoices') {
                  setTab(0)
            } else if (hash === '#allocation') {
                  setTab(1)
            } else {
                  setTab(0)
            }
      }, [hash]);

      return (
            data &&
            <>
                  <FundingContractPrintPreview isOpen={printDialog.isOpen} data={printDialog.data} handleClose={closePrintDialog} />
                  <SessionBox>
                        <SessionBoxHeader>
                              <Box sx={{ width: '100%' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                                          <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                                <Typography variant="h6" mb={0} fontSize="10px">Funding Contract ID No #{data?.contract_id}</Typography>
                                          </Box>
                                          <Button variant="contained" color="primary" onClick={() => openPrintDialog(data)}
                                                sx={{ display: "flex", gap: 2,  }}
                                          >
                                                <PrintIcon sx={{ color: '#fff', fontSize:"14px" }} />
                                                <Typography variant="h6" mb={1} fontSize="10px" color="#fff">PRINT</Typography>
                                          </Button>
                                    </Box>
                                    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center', mt: 4, mb: 0, columnGap: 2 }}>
                                          <ReadOnlyTextBox label={'Donor Name'} value={data?.donor_name} />
                                          <ReadOnlyTextBox label={'Fund Contract Amount'} value={data?.funding_received_amount} valueType={'number'} />
                                          <ReadOnlyTextBox label={'Allocated Amount'} value={formatVal(data?.allocated_amount, 'number')} />
                                          <ReadOnlyTextBox label={'Unallocated Amount'} value={formatVal(data?.unallocated_amount, 'number')} />
                                          <ReadOnlyTextBox label={'Fund Contract Date'} value={data?.funding_received_date} valueType={'number'} />
                                          <ReadOnlyTextBox label={'Created by'} value={data?.created_by} />
                                    </Box>
                                    <Box sx={{ width: '100%', alignItems: 'left', mt: 4, mb: 0, columnGap: 4, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr' }}>
                                          {Object.keys(branchTotals)?.map(branchName => (
                                                <Box sx={{ width: '100%', border: '1px solid #e6e6e6', borderRadius: '10px', padding: '10px' }} key={branchName}>
                                                      <Typography variant="h6" fontSize="14px">{branchName}</Typography>
                                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', }}>
                                                            <Typography variant="h6" fontSize="10px" color="#000" marginTop="10px">Allocated Amount</Typography>
                                                            <Typography variant="h5" fontSize="14px" >{formatVal(branchTotals[branchName], 'number')}</Typography>
                                                      </Box>
                                                </Box>
                                          ))}
                                    </Box>
                                    <Box sx={{ width: '100%', mt: 8, mb: -3 }}>
                                          <StyledTabs value={tab}>
                                                { hasPermission('viewFundReceivingInvoicesListUnderFundingContract') && <StyledTab label='Invoices' id={0} onClick={() => navigate(path + '#receivingInvoices', {state: {name : data?.donor_name}})}  /> }
                                                { hasPermission('viewFundAllocationListUnderFundingContract') && <StyledTab label='Allocation' id={0} onClick={() => navigate(path + '#allocation', {state: {name : data?.donor_name}})} /> }
                                          </StyledTabs>
                                    </Box>
                              </Box>
                        </SessionBoxHeader>

                        <SessionBoxContent noPaddingTop>
                              <Box sx={{ width: '100%' }}>
                                    {tab == 0 && hasPermission('viewFundReceivingInvoicesListUnderFundingContract') && <ReceivingInvoicesTabContent onReceivingInvoiceCreateSuccess={() => setRefreshFlag(!refreshFlag)} />}
                                    {tab == 1 && hasPermission('viewFundAllocationListUnderFundingContract') && <AllocationTabContent onAllocationCreateSuccess={() => setRefreshFlag(!refreshFlag)} />}
                              </Box>
                        </SessionBoxContent>
                  </SessionBox>
            </>
      )
};
export default FundReceivingDetail;
