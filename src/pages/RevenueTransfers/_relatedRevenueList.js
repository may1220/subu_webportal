import { Box } from "@mui/system";
import React from "react";
import { BasicTable } from "../../components";
import { useRelatedRevenue } from "../../features";
import { formatVal } from "../../utils/string";
import { useNavigate } from "react-router-dom";

const columns = [
      { id: 'ref_id', label: 'Reference ID', minWidth: 100 },
      { id: 'document_type', label: 'Document Type', minWidth: 100 },
      { id: 'created_at', label: 'Date & Time', minWidth: 100 },
      { id: 'source', label: 'Source', minWidth: 100 },
      { id : "committee_name", label : "Committee Name", minWidth : 100},
      { id : "shop_name", label : "Shop Name", minWidth : 100},
      { id: 'amount', label: 'Amount', minWidth: 100 },
];



const createData = (data = []) => {
      return data.map(item => {
          return {
              ...item,
              committee_name : item?.committee?.mm_committee_name ?? "-",
              shop_name : item?.shop?.mm_name ?? "-",
              created_at: formatVal(item.created_at, 'date'),
          }
      })
  }


const RelatedRevenueList = (props) => {
      const navigate = useNavigate();
      const { getRelatedRevenue,  relatedRevenue } = useRelatedRevenue();

      React.useEffect(() => {
        getRelatedRevenue(props.revenue_transfers_id);
      }, [props.revenue_transfers_id]);

      function handleOnRowClick(data) {
        if(data.document_type == 'Deposit'){
            navigate('deposits/' + data._id, { state: { name: data.ref_id } })
        }else{
            navigate('settlements/' + data._id, { state: { name: data.ref_id } })
        }
      }
    

      return (
            <>
                  {/* Table */}
                  <Box sx={{ margin: "20px 0 20px 0" }}>
                         {
                                relatedRevenue && (
                                    <BasicTable
                                        isLoading={false}
                                        isError={false}
                                        errorMsg={''}
                                        onError={() => console.log('to handle the error')}
                                        columnsConfig={columns}
                                        rowData={createData(relatedRevenue)}
                                        noPagination
                                        handleOnRowClick={handleOnRowClick}
                                    />
                                )
                            }
                  </Box>
            </>
      )
}

export default RelatedRevenueList;