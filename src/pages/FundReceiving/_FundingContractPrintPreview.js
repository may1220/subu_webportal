import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import TYPrintPreviewDialog, {
  TYPrintPage,
  TYPrintTitle,
} from "../../components/Dailog/TYPrintPreview";
import { useFundReceivingInvoice } from "../../features";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useParams } from "react-router-dom";
import { formatVal } from "../../utils/string";
/**
 * ## Deposit print preview
 * @param {Boolean} isOpen
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const FundingContractPrintPreview = (props) => {
  const data = props.data;
  const { receiving_id } = useParams();
  const { fundReceivingInvoice, getFundReceivingInvoiceListByContractId } = useFundReceivingInvoice();
  const totalAmount = fundReceivingInvoice?.reduce((accumulator, item) => accumulator + item.funding_receiving_invoice_amount,0);

  React.useEffect(() => {
    getFundReceivingInvoiceListByContractId(receiving_id);
  }, []);


  return (
    <TYPrintPreviewDialog
      open={props.isOpen}
      isOpen={props.isOpen}
      handleClose={props.handleClose}
    >
      <TYPrintPage>
        <Box sx={{ position: "relative" }}>
          <TYPrintTitle title="FUND CONTRACT" />
          {/* <GridView dataSource={upperGrid}/> */}
          <div
            style={{
              height: "2px",
              borderBottom: "1px dashed rgba(153, 153, 153, 0.4)",
              margin: "1cm 0",
            }}
          />
          <Box
            sx={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "5fr 2fr",
              mt: 2,
              mb: 25,
              columnGap: 2,
            }}
          >
            <Box sx={{ mt: 2, mb: 0, columnGap: 2 }}>
              <Typography variant="h6" mb={0} fontSize="10px">
                Donor
              </Typography>
              <Typography variant="h4" mb={0} fontSize="16px" color="black">
                {data?.donor_name}
              </Typography>
            </Box>
            <Box sx={{ mt: 2, mb: 0, columnGap: 2 }}>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                <Box>
                  <Typography
                    variant="h6"
                    mb={0}
                    fontSize="11px"
                    fontWeight="bold"
                    color="#000"
                  >
                    Invoice Date
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" mb={0} fontSize="11px">
                    {data?.received_date}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          <TableContainer>
            <Table sx={{ minWidth: 700 }}>
              <TableHead
                style={{ backgroundColor: "#EAEAEA", borderRadius: "10px" }}
              >
                <TableRow>
                  <TableCell
                    style={{ borderBottom: "none", fontWeight: "bold", color: 'black' }}
                  >
                    Description
                  </TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none", fontWeight: "bold",color: 'black' }}
                  >
                    Qty
                  </TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none", fontWeight: "bold",color: 'black' }}
                  >
                    Price
                  </TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none", fontWeight: "bold", color: 'black' }}
                  >
                    Amount
                  </TableCell>
                </TableRow>
              </TableHead>
              
              <TableBody>
                {fundReceivingInvoice.length !== 0
                  ? fundReceivingInvoice.map((data, index) => (
                      <>
                        <TableRow key={index}>
                          <TableCell style={{ color: 'black' }}>{data?.description}</TableCell>
                          <TableCell  style={{ color: 'black' }} align="right">1</TableCell>
                          <TableCell  style={{ color: 'black' }} align="right">
                            {formatVal(data?.funding_receiving_invoice_amount, 'number')}
                          </TableCell>
                          <TableCell align="right"  style={{ color: 'black' }}>
                            {formatVal(data?.funding_receiving_invoice_amount, 'number')}
                          </TableCell>
                        </TableRow>
                      </>
                    ))
                  : null}

                <TableRow>
                  <TableCell style={{ borderBottom: "none" }}></TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none", color: 'black' }}
                  ></TableCell>
                  <TableCell align="right" style={{ color: 'black' }}>Subtotal</TableCell>
                  <TableCell align="right" style={{ color: 'black' }}>{formatVal(totalAmount, 'number')}</TableCell>
                </TableRow>

                <TableRow>
                  <TableCell style={{ borderBottom: "none", color: 'black' }}></TableCell>
                  <TableCell style={{ borderBottom: "none", color: 'black' }}></TableCell>
                  <TableCell align="right" style={{ borderBottom: "none", color: 'black' }}>
                    Total Amount
                  </TableCell>
                  <TableCell align="right" style={{ borderBottom: "none", color: 'black' }}>
                    {formatVal(totalAmount, 'number')}
                  </TableCell>
                </TableRow>

              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </TYPrintPage>
    </TYPrintPreviewDialog>
  );
};

export default FundingContractPrintPreview;
