package com.example.comidarapida;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.navigation.fragment.NavHostFragment;

public class PedidoFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_pedido, container, false);

        // Leemos el argumento que envió ProductosFragment
        int productoId = getArguments() != null
                // value default y en else para evitar crash si el Bundle no existe
                ? getArguments().getInt("productoId", -1) : -1;

        TextView txtPedido = v.findViewById(R.id.tvPedido);
        txtPedido.setText("Carrito — producto id: " + productoId);

        v.findViewById(R.id.btnSiguiente).setOnClickListener(view -> {
            // Enviamos a Pago
            Bundle args = new Bundle();
            args.putInt("productoId", productoId);
            NavHostFragment.findNavController(this)
                    .navigate(R.id.action_nav_pedido_to_nav_pago, args);
        });

        return v;
    }
}