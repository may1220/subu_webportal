import React, {useState} from "react";
import AddIcon from '@mui/icons-material/Add';
import { Box } from "@mui/material";
import { BasicTable, LoadingButton, StatusChip } from "../../components";
import CreateOrderDialog from './_createOrder';
import { useCommittee } from "../../features";
import { useEffect } from "react";
import { formatVal } from "../../utils/string";
import { useLocation, useNavigate } from "react-router-dom";

const columns = [
      { id: 'settlement_id', label: 'Order ID', minWidth: 100 },
      { id: 'order_date', label:'Order date', minWidth: 100 },
      { id: 'shop_name', label: 'Shop Name', minWidth: 100 },
      { id: 'amount', label: 'Total Amount', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 },
      { id: 'created_at', label: 'Created Date & Time', minWidth: 100 },
      { id: 'created_by', label: 'Created By', minWidth: 100 },
];

const createData = (data = []) => {
      return data.map(item => {
            return {
                  ...item,
                  order_date: formatVal(item.order_date, 'date'),
                  amount: formatVal(item.total_sale_amount, 'number'),
                  created_at: formatVal(item.created_at, 'date'),
                  status: <StatusChip type={`${item.status == 'draft' ? 'draft' : item.status == 'readytosettle' ? 'info' : 'success'}`} text={item.status} />
            }
      })
}

/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const OrderTabContent = (props) => {

      const committeeId = props.committeeId

      const {
            fetchSettlementListByCommitteeId,
            changeSettlementCurrentPage,
            changeSettlementRowsPerPage,

            settlements,
            isLoading,
            isError,

            errorMessage,
            settlementRowsPerPage,
            settlementCurrentPage,
            settlementTotalRows
      } = useCommittee();

      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;

      const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

      const [refreshFlag, setRefreshFlag] = useState(false);

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchSettlementListByCommitteeId(committeeId)
      }, [settlementCurrentPage, settlementRowsPerPage, committeeId, refreshFlag]);

      return (
            <Box sx={{ mt: 1 }}>
                  <CreateOrderDialog open={isCreateDialogOpen} onClose={() => setCreateDialogOpen(false)} committeeId={props?.committeeId} onCreateSuccess={() => { setRefreshFlag(!refreshFlag); props.onOrderCreateSuccess() }}/>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content' }}>
                        </Box>
                        <LoadingButton
                              isLoading={false}
                              label="Create"
                              onClick={() => setCreateDialogOpen(true)}
                              loadingIconSize={20}
                              action="createOrderListUnderCommittee"
                              variant='text'
                        >
                              <AddIcon sx={{ mr: 2 }} /> Create new
                        </LoadingButton>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMessage}
                        onError={() => handleOnError()}
                        columnsConfig={columns}
                        rowData={createData(settlements)}
                        rowsPerPage={settlementRowsPerPage}
                        page={settlementCurrentPage}
                        totalRow={settlementTotalRows}
                        handleChangePage={(val) => { changeSettlementCurrentPage(val); }}
                        handleChangeRowsPerPage={(val) => { changeSettlementRowsPerPage(val); }}
                        handleOnRowClick={(row) => navigate('settlement/' + row._id, { state: { name: row.settlement_id, hash: hash } })} 
                 />
            </Box>
      )
}

export default OrderTabContent;