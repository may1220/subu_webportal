import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import TYPrintPreviewDialog, {
  TYPrintPage,
  TYPrintTitle,
} from "../../components/Dailog/TYPrintPreview";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { formatVal } from "../../utils/string";

/**
 * ## Deposit print preview
 * @param {Boolean} isOpen
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const FundReceivingPrintPreview = (props) => {
  const data = props.data;

  return (
    <TYPrintPreviewDialog
      open={props.isOpen}
      isOpen={props.isOpen}
      handleClose={props.handleClose}
    >
      <TYPrintPage>
        <Box sx={{ position: "relative" }}>
          <TYPrintTitle title="FUND RECEIVING INVOICE" />
          {/* <GridView dataSource={upperGrid}/> */}
          <div style={{height: "2px",margin: "1cm 0",}} />
          <Box
            sx={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "6fr 3fr",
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
                    {data?.funding_receiving_invoice_date}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                <Box>
                  <Typography
                    variant="h6"
                    mb={0}
                    fontSize="11px"
                    fontWeight="bold"
                    color="#000"
                  >
                    Invoice Number
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" mb={0} fontSize="11px">
                    {data?.invoice_no}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                <Box>
                  <Typography
                    variant="h6"
                    mb={0}
                    fontSize="11px"
                    fontWeight="bold"
                    color="#000"
                  >
                    Reference Number
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" mb={0} fontSize="11px">
                    {data?.reference_number}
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
                    style={{ borderBottom: "none", fontWeight: "bold", color: 'black' }}
                  >
                    Qty
                  </TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none", fontWeight: "bold", color: 'black' }}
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

                <TableRow>
                  <TableCell style={{ color: 'black' }}>{data?.description}</TableCell>
                  <TableCell align="right" style={{ color: 'black' }} >1</TableCell>
                  <TableCell align="right" style={{ color: 'black' }}>
                    {formatVal(data?.funding_receiving_invoice_amount, 'number')}
                  </TableCell>
                  <TableCell align="right" style={{ color: 'black' }}>
                    {formatVal(data?.funding_receiving_invoice_amount, 'number')}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell style={{ borderBottom: "none" }}></TableCell>
                  <TableCell
                    align="right"
                    style={{ borderBottom: "none" }}
                  ></TableCell>
                  <TableCell align="right" style={{ color: 'black' }}>Subtotal</TableCell>
                  <TableCell align="right" style={{ color: 'black' }}> {formatVal(data?.funding_receiving_invoice_amount, 'number')}</TableCell>
                </TableRow>

                <TableRow>
                  <TableCell style={{ borderBottom: "none", color: 'black' }}></TableCell>
                  <TableCell style={{ borderBottom: "none", color: 'black' }}></TableCell>
                  <TableCell align="right" style={{ borderBottom: "none", color: 'black' }}>
                    Total Amount
                  </TableCell>
                  <TableCell align="right" style={{ borderBottom: "none", color: 'black' }}>
                    {formatVal(data?.funding_receiving_invoice_amount, 'number')}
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

export default FundReceivingPrintPreview;
